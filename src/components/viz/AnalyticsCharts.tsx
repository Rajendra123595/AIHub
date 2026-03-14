'use client';

import { useEffect, useRef, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';

type AgentRecord = {
  id: string;
  name: string;
  category?: string;
  rating?: number;
  reviewCount?: number;
  favoriteCount?: number;
};

const CATEGORY_COLORS: Record<string, string> = {
  coding: '#6366f1',
  writing: '#f59e0b',
  image: '#8b5cf6',
  productivity: '#10b981',
};
const DEFAULT_COLOR = '#64748b';

function popularityScore(a: AgentRecord): number {
  const r = typeof a.rating === 'number' ? a.rating : 0;
  const rev = typeof a.reviewCount === 'number' ? a.reviewCount : 0;
  const fav = typeof a.favoriteCount === 'number' ? a.favoriteCount : 0;
  return r * 2 + rev + fav * 0.5;
}

async function fetchAgents(): Promise<AgentRecord[]> {
  const res = await fetch('/api/agents?limit=100');
  if (!res.ok) return [];
  const { data } = await res.json();
  return Array.isArray(data) ? data : [];
}

export function AnalyticsCharts() {
  const barRef = useRef<HTMLDivElement>(null);
  const pieRef = useRef<HTMLDivElement>(null);
  const lineRef = useRef<HTMLDivElement>(null);

  const { data: agents = [] } = useQuery({
    queryKey: ['analytics-agents'],
    queryFn: fetchAgents,
  });

  const { topAgents, categoryStats, popularityCurve } = useMemo(() => {
    const withScore = agents
      .map((a) => ({ ...a, score: popularityScore(a) }))
      .sort((a, b) => b.score - a.score);
    const topAgents = withScore.slice(0, 10).map((a) => ({
      ...a,
      label: (a.name || 'Agent').length > 18 ? (a.name || 'Agent').slice(0, 16) + '…' : (a.name || 'Agent'),
    }));
    const byCategory: Record<string, number> = {};
    agents.forEach((a) => {
      const c = (a.category || 'Other').toLowerCase();
      byCategory[c] = (byCategory[c] || 0) + 1;
    });
    const categoryStats = Object.entries(byCategory).map(([category, count]) => ({
      category,
      count,
    }));
    const popularityCurve = withScore.map((a, i) => ({
      rank: i + 1,
      name: a.name,
      score: a.score,
    }));
    return { topAgents, categoryStats, popularityCurve };
  }, [agents]);

  // Top AI agents bar chart
  useEffect(() => {
    if (!barRef.current || topAgents.length === 0) return;
    let cancelled = false;
    const el = barRef.current;

    const run = async () => {
      const d3 = await import('d3');
      if (cancelled || !el) return;

      const margin = { top: 20, right: 20, bottom: 60, left: 50 };
      const width = el.clientWidth - margin.left - margin.right;
      const height = 280 - margin.top - margin.bottom;

      el.querySelectorAll('svg').forEach((s) => s.remove());

      const x = d3
        .scaleBand()
        .domain(topAgents.map((a) => a.label))
        .range([0, width])
        .padding(0.25);

      const maxScore = Math.max(...topAgents.map((a) => a.score), 1);
      const y = d3.scaleLinear().domain([0, maxScore]).range([height, 0]);

      const svg = d3
        .select(el)
        .append('svg')
        .attr('width', width + margin.left + margin.right)
        .attr('height', height + margin.top + margin.bottom)
        .append('g')
        .attr('transform', `translate(${margin.left},${margin.top})`);

      svg
        .append('g')
        .attr('transform', `translate(0,${height})`)
        .call(d3.axisBottom(x))
        .selectAll('text')
        .attr('fill', '#94a3b8')
        .attr('transform', 'rotate(-35)')
        .style('text-anchor', 'end')
        .style('font-size', '11px');

      svg.append('g').call(d3.axisLeft(y).ticks(6)).selectAll('text').attr('fill', '#94a3b8');

      svg
        .selectAll('rect')
        .data(topAgents)
        .join('rect')
        .attr('x', (d) => x(d.label) ?? 0)
        .attr('y', (d) => y(d.score))
        .attr('width', x.bandwidth())
        .attr('height', (d) => height - y(d.score))
        .attr('fill', (d) => CATEGORY_COLORS[(d.category || '').toLowerCase()] || '#6366f1')
        .attr('rx', 4);
    };

    run();
    return () => {
      cancelled = true;
      el?.querySelectorAll('svg').forEach((s) => s.remove());
    };
  }, [topAgents]);

  // Category distribution pie chart
  useEffect(() => {
    if (!pieRef.current || categoryStats.length === 0) return;
    let cancelled = false;
    const el = pieRef.current;

    const run = async () => {
      const d3 = await import('d3');
      if (cancelled || !el) return;

      const size = Math.min(el.clientWidth, 320);
      const radius = size / 2 - 20;
      const margin = { top: 20, right: 20, bottom: 20, left: 20 };

      el.querySelectorAll('svg').forEach((s) => s.remove());

      const pie = d3.pie<{ category: string; count: number }>().value((d) => d.count);
      const arc = d3.arc<d3.PieArcDatum<{ category: string; count: number }>>().innerRadius(0).outerRadius(radius);
      const labelArc = d3.arc<d3.PieArcDatum<{ category: string; count: number }>>().innerRadius(radius * 0.6).outerRadius(radius);

      const arcs = pie(categoryStats);

      const svg = d3
        .select(el)
        .append('svg')
        .attr('width', size + margin.left + margin.right)
        .attr('height', size + margin.top + margin.bottom)
        .append('g')
        .attr('transform', `translate(${size / 2 + margin.left},${size / 2 + margin.top})`);

      svg
        .selectAll('path')
        .data(arcs)
        .join('path')
        .attr('d', (d) => arc(d) ?? '')
        .attr('fill', (d) => CATEGORY_COLORS[d.data.category] || DEFAULT_COLOR)
        .attr('stroke', '#1e293b')
        .attr('stroke-width', 1);

      svg
        .selectAll('text')
        .data(arcs)
        .join('text')
        .attr('transform', (d) => `translate(${labelArc.centroid(d)})`)
        .attr('text-anchor', 'middle')
        .attr('fill', '#e2e8f0')
        .style('font-size', '12px')
        .text((d) => `${d.data.category} (${d.data.count})`);
    };

    run();
    return () => {
      cancelled = true;
      el?.querySelectorAll('svg').forEach((s) => s.remove());
    };
  }, [categoryStats]);

  // Agent popularity line chart (rank vs score)
  useEffect(() => {
    if (!lineRef.current || popularityCurve.length === 0) return;
    let cancelled = false;
    const el = lineRef.current;

    const run = async () => {
      const d3 = await import('d3');
      if (cancelled || !el) return;

      const margin = { top: 20, right: 20, bottom: 40, left: 50 };
      const width = el.clientWidth - margin.left - margin.right;
      const height = 260 - margin.top - margin.bottom;

      el.querySelectorAll('svg').forEach((s) => s.remove());

      const x = d3
        .scaleLinear()
        .domain([1, Math.max(popularityCurve.length, 2)])
        .range([0, width]);

      const maxScore = Math.max(...popularityCurve.map((d) => d.score), 1);
      const y = d3.scaleLinear().domain([0, maxScore]).range([height, 0]);

      const line = d3
        .line<{ rank: number; score: number }>()
        .x((d) => x(d.rank))
        .y((d) => y(d.score))
        .curve(d3.curveMonotoneX);

      const svg = d3
        .select(el)
        .append('svg')
        .attr('width', width + margin.left + margin.right)
        .attr('height', height + margin.top + margin.bottom)
        .append('g')
        .attr('transform', `translate(${margin.left},${margin.top})`);

      svg
        .append('g')
        .attr('transform', `translate(0,${height})`)
        .call(d3.axisBottom(x).ticks(Math.min(10, popularityCurve.length)))
        .selectAll('text')
        .attr('fill', '#94a3b8');

      svg.append('g').call(d3.axisLeft(y).ticks(6)).selectAll('text').attr('fill', '#94a3b8');

      svg
        .append('path')
        .datum(popularityCurve)
        .attr('fill', 'none')
        .attr('stroke', '#6366f1')
        .attr('stroke-width', 2)
        .attr('stroke-linecap', 'round')
        .attr('stroke-linejoin', 'round')
        .attr('d', line);

      svg
        .selectAll('circle')
        .data(popularityCurve.filter((_, i) => i % Math.ceil(popularityCurve.length / 15) === 0))
        .join('circle')
        .attr('cx', (d) => x(d.rank))
        .attr('cy', (d) => y(d.score))
        .attr('r', 3)
        .attr('fill', '#6366f1');
    };

    run();
    return () => {
      cancelled = true;
      el?.querySelectorAll('svg').forEach((s) => s.remove());
    };
  }, [popularityCurve]);

  const isEmpty = agents.length === 0;

  return (
    <div className="space-y-10">
      {isEmpty && (
        <div className="rounded-xl border border-slate-700 bg-slate-800/30 p-8 text-center text-slate-400">
          No agent data yet. Add published agents to see analytics.
        </div>
      )}

      {!isEmpty && (
        <>
          <section>
            <h2 className="text-lg font-semibold text-slate-200 mb-4">Top AI agents</h2>
            <p className="text-sm text-slate-400 mb-4">
              By popularity (rating, reviews, favorites). Top 10.
            </p>
            <div
              ref={barRef}
              className="rounded-xl border border-slate-700 bg-slate-800/30 p-4 min-h-[300px]"
            />
          </section>

          <section className="grid gap-8 md:grid-cols-2">
            <div>
              <h2 className="text-lg font-semibold text-slate-200 mb-4">Category distribution</h2>
              <p className="text-sm text-slate-400 mb-4">Share of agents per category.</p>
              <div
                ref={pieRef}
                className="rounded-xl border border-slate-700 bg-slate-800/30 p-4 flex items-center justify-center min-h-[340px]"
              />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-slate-200 mb-4">Agent popularity curve</h2>
              <p className="text-sm text-slate-400 mb-4">
                Popularity score by rank (all agents, sorted by score).
              </p>
              <div
                ref={lineRef}
                className="rounded-xl border border-slate-700 bg-slate-800/30 p-4 min-h-[300px]"
              />
            </div>
          </section>
        </>
      )}
    </div>
  );
}
