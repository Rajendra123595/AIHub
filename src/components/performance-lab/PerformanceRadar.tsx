'use client';

import { useEffect, useRef } from 'react';

type MetricPoint = {
  agentName: string;
  metrics: {
    length: number;
    time: number;
    creativity: number;
    relevance: number;
  };
};

interface PerformanceRadarProps {
  data: MetricPoint[];
}

export function PerformanceRadar({ data }: PerformanceRadarProps) {
  const svgRef = useRef<SVGSVGElement | null>(null);

  useEffect(() => {
    if (!svgRef.current || data.length === 0) return;
    let cancelled = false;

    const run = async () => {
      const d3 = await import('d3');
      if (cancelled || !svgRef.current) return;

      const svgEl = svgRef.current;
      const svg = d3.select(svgEl);
      svg.selectAll('*').remove();

      const width = 260;
      const height = 260;
      const centerX = width / 2;
      const centerY = height / 2;
      const radius = 100;
      svg.attr('viewBox', `0 0 ${width} ${height}`);

      const axes = ['length', 'time', 'creativity', 'relevance'] as const;
      const angleSlice = (Math.PI * 2) / axes.length;

      // Axis grid
      const levels = 4;
      for (let level = 1; level <= levels; level++) {
        const levelRadius = (radius / levels) * level;
        const points = axes.map((_, i) => {
          const angle = i * angleSlice - Math.PI / 2;
          return [
            centerX + levelRadius * Math.cos(angle),
            centerY + levelRadius * Math.sin(angle),
          ];
        });
        svg
          .append('polygon')
          .attr('points', points.map((p) => p.join(',')).join(' '))
          .attr('fill', 'none')
          .attr('stroke', '#1f2937')
          .attr('stroke-width', 0.5);
      }

      // Axis labels
      axes.forEach((axis, i) => {
        const angle = i * angleSlice - Math.PI / 2;
        const x = centerX + (radius + 14) * Math.cos(angle);
        const y = centerY + (radius + 14) * Math.sin(angle);
        svg
          .append('text')
          .attr('x', x)
          .attr('y', y)
          .attr('text-anchor', 'middle')
          .attr('alignment-baseline', 'middle')
          .attr('fill', '#9ca3af')
          .attr('font-size', 10)
          .text(axis.charAt(0).toUpperCase() + axis.slice(1));
      });

      const color = d3.scaleOrdinal<string, string>()
        .domain(data.map((d) => d.agentName))
        .range(['#6366f1', '#22c55e', '#f97316', '#e11d48', '#0ea5e9']);

      data.forEach((entry, idx) => {
        const values = axes.map((axis, i) => {
          const v = entry.metrics[axis];
          const angle = i * angleSlice - Math.PI / 2;
          const r = radius * Math.max(0, Math.min(1, v));
          return [
            centerX + r * Math.cos(angle),
            centerY + r * Math.sin(angle),
          ];
        });
        svg
          .append('polygon')
          .attr('points', values.map((p) => p.join(',')).join(' '))
          .attr('fill', color(entry.agentName))
          .attr('fill-opacity', 0.12)
          .attr('stroke', color(entry.agentName))
          .attr('stroke-width', 1.2)
          .attr('stroke-linejoin', 'round');
      });
    };

    run();
    return () => {
      cancelled = true;
    };
  }, [data]);

  return (
    <svg ref={svgRef} className="h-64 w-full" />
  );
}

