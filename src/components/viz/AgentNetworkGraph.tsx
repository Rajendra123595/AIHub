'use client';

import { useEffect, useRef, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';

const CATEGORIES = ['coding', 'writing', 'image', 'productivity'] as const;
const CATEGORY_COLORS: Record<string, string> = {
  coding: '#6366f1',
  writing: '#f59e0b',
  image: '#8b5cf6',
  productivity: '#10b981',
};
const CATEGORY_LABELS: Record<string, string> = {
  coding: 'Coding',
  writing: 'Writing',
  image: 'Image',
  productivity: 'Productivity',
};

// Seed data when API returns no agents (e.g. empty DB)
const SEED_AGENTS: { id: string; name: string; category: string; description: string }[] = [
  { id: 'seed-1', name: 'Code Assistant', category: 'coding', description: 'Helps write and review code' },
  { id: 'seed-2', name: 'Doc Writer', category: 'writing', description: 'Drafts documents and content' },
  { id: 'seed-3', name: 'Image Gen', category: 'image', description: 'Generates images from prompts' },
  { id: 'seed-4', name: 'Task Manager', category: 'productivity', description: 'Organizes tasks and notes' },
  { id: 'seed-5', name: 'Refactor Pro', category: 'coding', description: 'Refactors and optimizes code' },
  { id: 'seed-6', name: 'Blog Writer', category: 'writing', description: 'Creates blog posts and articles' },
  { id: 'seed-7', name: 'Art Studio', category: 'image', description: 'Creative image generation' },
  { id: 'seed-8', name: 'Calendar AI', category: 'productivity', description: 'Schedules and reminders' },
  { id: 'seed-9', name: 'Debug Helper', category: 'coding', description: 'Finds and fixes bugs' },
  { id: 'seed-10', name: 'Copy Editor', category: 'writing', description: 'Edits and polishes copy' },
  { id: 'seed-11', name: 'Design Bot', category: 'image', description: 'Design and layout assistance' },
  { id: 'seed-12', name: 'Focus Coach', category: 'productivity', description: 'Productivity and focus tips' },
];

type GraphNode = {
  id: string;
  name: string;
  category: string;
  description?: string;
  x?: number;
  y?: number;
  fx?: number | null;
  fy?: number | null;
};

type GraphLink = { source: GraphNode; target: GraphNode };

async function fetchAgentsForGraph(): Promise<GraphNode[]> {
  try {
    const res = await fetch('/api/agents?limit=40');
    if (!res.ok) return [];
    const { data } = await res.json();
    if (!Array.isArray(data) || data.length === 0) return SEED_AGENTS as GraphNode[];
    return data.map((a: { id: string; name: string; category?: string; description?: string }) => ({
      id: a.id,
      name: a.name,
      category: CATEGORIES.includes((a.category || '').toLowerCase() as (typeof CATEGORIES)[number])
        ? (a.category as string).toLowerCase()
        : CATEGORIES[Math.abs(a.id.split('').reduce((s: number, c: string) => s + c.charCodeAt(0), 0)) % 4],
      description: a.description || '',
    }));
  } catch {
    return SEED_AGENTS as GraphNode[];
  }
}

function getCategoryCenter(category: string, width: number, height: number): [number, number] {
  const idx = CATEGORIES.indexOf(category as (typeof CATEGORIES)[number]);
  if (idx === -1) return [width / 2, height / 2];
  const cols = 2;
  const row = Math.floor(idx / cols);
  const col = idx % cols;
  const pad = 0.2;
  const x = width * (pad + (col + 0.5) * (1 - 2 * pad) / cols);
  const y = height * (pad + (row + 0.5) * (1 - 2 * pad) / 2);
  return [x, y];
}

export function AgentNetworkGraph() {
  const containerRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const simulationRef = useRef<{ stop: () => void } | null>(null);
  const [tooltip, setTooltip] = useState<{ x: number; y: number; node: GraphNode } | null>(null);
  const [dimensions, setDimensions] = useState({ width: 800, height: 420 });
  const router = useRouter();

  const { data: agents = [] } = useQuery({
    queryKey: ['agents-graph'],
    queryFn: fetchAgentsForGraph,
  });

  const handleNodeClick = useCallback(
    (id: string) => {
      if (id.startsWith('seed-')) return;
      router.push(`/discover/${id}`);
    },
    [router]
  );

  useEffect(() => {
    if (!containerRef.current || !svgRef.current || !agents.length) return;

    let cancelled = false;
    const svgEl = svgRef.current;

    void import('d3').then((d3) => {
      if (cancelled || !svgEl) return;
      const svg = d3.select(svgEl);
    svg.selectAll('*').remove();

    const width = dimensions.width;
    const height = dimensions.height;

    svg.attr('viewBox', [0, 0, width, height].join(' '));

    const nodes: GraphNode[] = agents.map((a) => ({
      ...a,
      x: width / 2 + (Math.random() - 0.5) * width * 0.4,
      y: height / 2 + (Math.random() - 0.5) * height * 0.4,
    }));

    const linkPairs: [string, string][] = [];
    const byCategory = new Map<string, GraphNode[]>();
    nodes.forEach((n) => {
      const list = byCategory.get(n.category) || [];
      list.push(n);
      byCategory.set(n.category, list);
    });
    byCategory.forEach((list) => {
      for (let i = 0; i < list.length - 1; i++) {
        linkPairs.push([list[i].id, list[i + 1].id]);
      }
      if (list.length >= 2) {
        linkPairs.push([list[0].id, list[list.length - 1].id]);
      }
    });
    for (let i = 0; i < Math.min(nodes.length * 0.5, 25); i++) {
      const a = nodes[Math.floor(Math.random() * nodes.length)];
      const b = nodes[Math.floor(Math.random() * nodes.length)];
      if (a.id !== b.id && !linkPairs.some(([s, t]) => (s === a.id && t === b.id) || (s === b.id && t === a.id))) {
        linkPairs.push([a.id, b.id]);
      }
    }

    const links = linkPairs.map(([a, b]) => ({
      source: nodes.find((n) => n.id === a)!,
      target: nodes.find((n) => n.id === b)!,
    }));

    const forceLink = d3
      .forceLink<GraphNode, GraphLink>(links)
      .id((d) => d.id)
      .distance(60)
      .strength(0.3);
    const forceNode = d3.forceManyBody().strength(-120);
    const forceCollide = d3.forceCollide().radius(28);
    const forceCenter = d3.forceCenter(width / 2, height / 2);

    const categoryForceX = d3.forceX((d: GraphNode) => getCategoryCenter(d.category, width, height)[0]).strength(0.08);
    const categoryForceY = d3.forceY((d: GraphNode) => getCategoryCenter(d.category, width, height)[1]).strength(0.08);

      const g = svg.append('g');

      const link = g
        .append('g')
        .attr('class', 'links')
        .selectAll('line')
        .data(links)
        .join('line')
        .attr('stroke', '#475569')
        .attr('stroke-opacity', 0.5)
        .attr('stroke-width', 1.5);

      const node = g
        .append('g')
        .attr('class', 'nodes')
        .selectAll('g')
        .data(nodes)
        .join('g')
        .attr('cursor', (d: GraphNode) => (d.id.startsWith('seed-') ? 'default' : 'pointer'))
        .style('filter', 'drop-shadow(0 2px 4px rgba(0,0,0,0.3))');

      node
        .append('circle')
        .attr('r', 14)
        .attr('fill', (d: GraphNode) => CATEGORY_COLORS[d.category] || '#64748b')
        .attr('stroke', (d: GraphNode) => CATEGORY_COLORS[d.category] || '#64748b')
        .attr('stroke-width', 2)
        .attr('stroke-opacity', 0.8);

      node
        .append('text')
        .attr('text-anchor', 'middle')
        .attr('dy', 4)
        .attr('fill', '#fff')
        .attr('font-size', 10)
        .attr('font-weight', 600)
        .attr('pointer-events', 'none')
        .text((d: GraphNode) => (d.name.length > 8 ? d.name.slice(0, 7) + '…' : d.name));

      function tick() {
        link
          .attr('x1', (d: GraphLink) => d.source.x!)
          .attr('y1', (d: GraphLink) => d.source.y!)
          .attr('x2', (d: GraphLink) => d.target.x!)
          .attr('y2', (d: GraphLink) => d.target.y!);
        node.attr('transform', (d: GraphNode) => `translate(${d.x},${d.y})`);
      }

      const simulation = d3
        .forceSimulation(nodes)
        .force('link', forceLink)
        .force('charge', forceNode)
        .force('collide', forceCollide)
        .force('center', forceCenter)
        .force('categoryX', categoryForceX)
        .force('categoryY', categoryForceY)
        .alpha(0.8)
        .alphaDecay(0.02)
        .on('tick', tick);

      simulationRef.current = simulation;

      node.call(
        d3.drag<SVGGElement, GraphNode>()
          .on('start', (event: { active: number; subject: GraphNode }) => {
            if (!event.active) simulation.alphaTarget(0.3).restart();
            event.subject.fx = event.subject.x;
            event.subject.fy = event.subject.y;
          })
          .on('drag', (event: { x: number; y: number; subject: GraphNode }) => {
            event.subject.fx = event.x;
            event.subject.fy = event.y;
          })
          .on('end', (event: { active: number; subject: GraphNode }) => {
            if (!event.active) simulation.alphaTarget(0);
            event.subject.fx = null;
            event.subject.fy = null;
          }) as never
      );

      const containerEl = containerRef.current;
      node
        .on('mouseenter', function (event: MouseEvent, d: GraphNode) {
          d3.select(this).select('circle').attr('r', 18).attr('stroke-width', 3);
          const rect = containerEl?.getBoundingClientRect();
          if (rect) setTooltip({ x: event.clientX - rect.left, y: event.clientY - rect.top, node: d });
        })
        .on('mousemove', function (event: MouseEvent, d: GraphNode) {
          const rect = containerEl?.getBoundingClientRect();
          if (rect) setTooltip((t) => (t && t.node.id === d.id ? { ...t, x: event.clientX - rect.left, y: event.clientY - rect.top } : t));
        })
        .on('mouseleave', function (_: MouseEvent, d: GraphNode) {
          d3.select(this).select('circle').attr('r', 14).attr('stroke-width', 2);
          setTooltip((t) => (t && t.node.id === d.id ? null : t));
        })
        .on('click', (_: MouseEvent, d: GraphNode) => {
          handleNodeClick(d.id);
        });
    });

    return () => {
      cancelled = true;
      simulationRef.current?.stop();
      simulationRef.current = null;
    };
  }, [agents, dimensions, handleNodeClick]);

  useEffect(() => {
    if (!containerRef.current) return;
    const ro = new ResizeObserver((entries) => {
      const { width, height } = entries[0].contentRect;
      setDimensions({ width: Math.max(300, width), height: Math.max(300, Math.min(480, height)) });
    });
    ro.observe(containerRef.current);
    return () => ro.disconnect();
  }, []);

  return (
    <section className="w-full">
      <h2 className="mb-4 text-2xl font-bold text-white">Agent Network</h2>
      <p className="mb-4 text-sm text-slate-400">
        Nodes are grouped by category. Drag nodes, hover for details, click to open (real agents only).
      </p>
      <div className="flex flex-wrap gap-3 mb-4">
        {CATEGORIES.map((cat) => (
          <span
            key={cat}
            className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium"
            style={{ backgroundColor: `${CATEGORY_COLORS[cat]}22`, color: CATEGORY_COLORS[cat] }}
          >
            <span className="h-2 w-2 rounded-full" style={{ backgroundColor: CATEGORY_COLORS[cat] }} />
            {CATEGORY_LABELS[cat]}
          </span>
        ))}
      </div>
      <div
        ref={containerRef}
        className="relative w-full overflow-hidden rounded-xl border border-slate-700 bg-slate-900/60"
        style={{ height: dimensions.height }}
      >
        <svg
          ref={svgRef}
          className="h-full w-full"
          style={{ minHeight: 320 }}
        />
        {tooltip && (
          <div
            className="pointer-events-none absolute z-10 rounded-lg border border-slate-600 bg-slate-800 px-3 py-2 text-left shadow-xl"
            style={{
              left: Math.min(tooltip.x + 12, dimensions.width - 200),
              top: Math.max(8, tooltip.y - 60),
            }}
          >
            <div className="text-sm font-semibold text-white">{tooltip.node.name}</div>
            <div className="mt-0.5 text-xs text-slate-400">
              {CATEGORY_LABELS[tooltip.node.category] || tooltip.node.category}
            </div>
            {tooltip.node.description && (
              <div className="mt-1 max-w-[220px] text-xs text-slate-500 line-clamp-2">
                {tooltip.node.description}
              </div>
            )}
            {!tooltip.node.id.startsWith('seed-') && (
              <div className="mt-1.5 text-xs text-indigo-400">Click to open →</div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
