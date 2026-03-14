'use client';

import { useEffect, useRef } from 'react';

interface MetricBarData {
  agentName: string;
  length: number;
  time: number;
}

interface PerformanceBarsProps {
  data: MetricBarData[];
}

export function PerformanceBars({ data }: PerformanceBarsProps) {
  const ref = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!ref.current || data.length === 0) return;
    let cancelled = false;

    const run = async () => {
      const d3 = await import('d3');
      if (cancelled || !ref.current) return;
      const el = ref.current;

      const margin = { top: 16, right: 20, bottom: 60, left: 40 };
      const width = el.clientWidth - margin.left - margin.right;
      const height = 220 - margin.top - margin.bottom;

      el.querySelectorAll('svg').forEach((s) => s.remove());

      const svg = d3
        .select(el)
        .append('svg')
        .attr('width', width + margin.left + margin.right)
        .attr('height', height + margin.top + margin.bottom)
        .append('g')
        .attr('transform', `translate(${margin.left},${margin.top})`);

      const x = d3
        .scaleBand()
        .domain(data.map((d) => d.agentName))
        .range([0, width])
        .padding(0.3);

      const maxLen = Math.max(...data.map((d) => d.length), 1);
      const y = d3.scaleLinear().domain([0, maxLen]).range([height, 0]);

      svg
        .append('g')
        .attr('transform', `translate(0,${height})`)
        .call(d3.axisBottom(x).tickFormat((d: string) => (d.length > 10 ? d.slice(0, 9) + '…' : d)))
        .selectAll('text')
        .attr('fill', '#9ca3af')
        .attr('transform', 'rotate(-35)')
        .style('text-anchor', 'end')
        .style('font-size', '10px');

      svg
        .append('g')
        .call(d3.axisLeft(y).ticks(4))
        .selectAll('text')
        .attr('fill', '#9ca3af')
        .style('font-size', '10px');

      svg
        .selectAll('rect')
        .data(data)
        .join('rect')
        .attr('x', (d) => x(d.agentName) ?? 0)
        .attr('y', (d) => y(d.length))
        .attr('width', x.bandwidth())
        .attr('height', (d) => height - y(d.length))
        .attr('fill', '#6366f1')
        .attr('rx', 4);
    };

    run();
    return () => {
      cancelled = true;
      ref.current?.querySelectorAll('svg').forEach((s) => s.remove());
    };
  }, [data]);

  return <div ref={ref} className="w-full" />;
}

