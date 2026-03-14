'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import * as d3 from 'd3';

type Agent = {
  id: string;
  name: string;
  description?: string;
  category?: string;
};

type PipelineNode = Agent;
type PipelineNodeWithPos = PipelineNode & { x: number; y: number };
type PipelineLink = { source: PipelineNodeWithPos; target: PipelineNodeWithPos };

async function fetchAgents(): Promise<Agent[]> {
  try {
    const res = await fetch('/api/agents?limit=60');
    if (!res.ok) return [];
    const { data } = await res.json();
    if (!Array.isArray(data)) return [];
    return data.map((a: any) => ({
      id: a.id,
      name: a.name || 'Agent',
      description: a.description || '',
      category: a.category || '',
    }));
  } catch {
    return [];
  }
}

export function WorkflowSimulator() {
  const { data: agents = [] } = useQuery({
    queryKey: ['workflow-agents'],
    queryFn: fetchAgents,
  });

  const [pipeline, setPipeline] = useState<PipelineNode[]>([]);
  const [isRunning, setIsRunning] = useState(false);
  const svgRef = useRef<SVGSVGElement | null>(null);

  const addToPipeline = (agent: Agent) => {
    if (isRunning) return;
    setPipeline((prev) => [...prev, agent]);
  };

  const clearPipeline = () => {
    if (isRunning) return;
    setPipeline([]);
  };

  const nodesWithPosition = useMemo(() => {
    const width = 900;
    const height = 260;
    if (!pipeline.length) return { nodes: [] as PipelineNodeWithPos[], links: [] as PipelineLink[] };
    const stepX = width / (pipeline.length + 1);
    const y = height / 2;
    const nodes = pipeline.map((node, i) => ({
      ...node,
      x: (i + 1) * stepX,
      y,
    }));
    const links: PipelineLink[] = [];
    for (let i = 0; i < nodes.length - 1; i++) {
      links.push({ source: nodes[i], target: nodes[i + 1] });
    }
    return { nodes, links };
  }, [pipeline]);

  useEffect(() => {
    const svg = d3.select(svgRef.current);
    svg.selectAll('*').remove();

    const width = 900;
    const height = 260;
    svg.attr('viewBox', `0 0 ${width} ${height}`);

    const { nodes, links } = nodesWithPosition;

    // Arrow marker
    svg
      .append('defs')
      .append('marker')
      .attr('id', 'arrow')
      .attr('viewBox', '0 0 10 10')
      .attr('refX', 10)
      .attr('refY', 5)
      .attr('markerWidth', 6)
      .attr('markerHeight', 6)
      .attr('orient', 'auto-start-reverse')
      .append('path')
      .attr('d', 'M 0 0 L 10 5 L 0 10 z')
      .attr('fill', '#38bdf8');

    // Links
    const linkGroup = svg.append('g').attr('class', 'links');
    linkGroup
      .selectAll('line')
      .data(links)
      .enter()
      .append('line')
      .attr('x1', (d) => d.source.x)
      .attr('y1', (d) => d.source.y)
      .attr('x2', (d) => d.target.x)
      .attr('y2', (d) => d.target.y)
      .attr('stroke', '#38bdf8')
      .attr('stroke-width', 2)
      .attr('stroke-opacity', 0.7)
      .attr('marker-end', 'url(#arrow)');

    // Nodes
    const nodeGroup = svg.append('g').attr('class', 'nodes');
    const node = nodeGroup
      .selectAll('g')
      .data(nodes)
      .enter()
      .append('g')
      .attr('transform', (d) => `translate(${d.x},${d.y})`);

    node
      .append('circle')
      .attr('r', 20)
      .attr('fill', '#0f172a')
      .attr('stroke', '#38bdf8')
      .attr('stroke-width', 2)
      .attr('class', 'workflow-node');

    node
      .append('text')
      .attr('text-anchor', 'middle')
      .attr('dy', '0.35em')
      .attr('fill', '#e5e7eb')
      .attr('font-size', 11)
      .text((d) => (d.name.length > 16 ? d.name.slice(0, 14) + '…' : d.name));

    // Packets group (for animation)
    svg.append('g').attr('class', 'packets');
  }, [nodesWithPosition]);

  const runWorkflow = () => {
    if (isRunning || nodesWithPosition.links.length === 0 || !svgRef.current) return;
    setIsRunning(true);
    const svg = d3.select(svgRef.current);
    const packetGroup = svg.select<SVGGElement>('g.packets');
    packetGroup.selectAll('*').remove();

    const duration = 1200;

    nodesWithPosition.links.forEach((link, i) => {
      const packet = packetGroup
        .append('circle')
        .attr('r', 4)
        .attr('fill', '#facc15')
        .attr('cx', link.source.x)
        .attr('cy', link.source.y);

      packet
        .transition()
        .delay(i * 150)
        .duration(duration)
        .ease(d3.easeCubicInOut)
        .attr('cx', link.target.x)
        .attr('cy', link.target.y)
        .on('end', function () {
          d3.select(this).remove();
          if (i === nodesWithPosition.links.length - 1) {
            setIsRunning(false);
          }
        });
    });
  };

  const availableAgents = useMemo(
    () => agents.filter((a) => !pipeline.find((p) => p.id === a.id)),
    [agents, pipeline]
  );

  return (
    <div className="flex h-full min-h-[520px] flex-col gap-6 rounded-2xl border border-slate-700/60 bg-slate-900/40 p-4">
      <div className="flex flex-col gap-4 md:flex-row">
        <div className="md:w-1/3 space-y-3">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-400">
            Build workflow
          </h2>
          <p className="text-xs text-slate-500">
            Click agents to add them to the pipeline from left to right. Then run the workflow to
            see data packets flow through.
          </p>
          <div className="mt-2 h-56 overflow-y-auto rounded-xl border border-slate-700/70 bg-slate-900/60 p-2">
            {availableAgents.length === 0 ? (
              <p className="px-2 py-4 text-xs text-slate-500">
                No more agents to add. Clear the pipeline to start over.
              </p>
            ) : (
              <ul className="space-y-1.5">
                {availableAgents.map((agent) => (
                  <li key={agent.id}>
                    <button
                      type="button"
                      onClick={() => addToPipeline(agent)}
                      className="flex w-full items-start justify-between rounded-lg px-2 py-1.5 text-left text-xs text-slate-200 hover:bg-slate-800/80"
                    >
                      <span className="truncate">{agent.name}</span>
                      {agent.category && (
                        <span className="ml-2 shrink-0 rounded-full bg-slate-800 px-2 py-0.5 text-[10px] uppercase tracking-wide text-slate-400">
                          {agent.category}
                        </span>
                      )}
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
          <div className="flex gap-2 pt-1">
            <button
              type="button"
              onClick={runWorkflow}
              disabled={isRunning || nodesWithPosition.links.length === 0}
              className="inline-flex flex-1 items-center justify-center rounded-lg bg-emerald-600 px-3 py-2 text-xs font-medium text-white disabled:cursor-not-allowed disabled:bg-emerald-800"
            >
              {isRunning ? 'Running...' : 'Run workflow'}
            </button>
            <button
              type="button"
              onClick={clearPipeline}
              disabled={isRunning || pipeline.length === 0}
              className="inline-flex items-center justify-center rounded-lg border border-slate-600 px-3 py-2 text-xs font-medium text-slate-200 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Clear
            </button>
          </div>
        </div>
        <div className="md:w-2/3 rounded-xl border border-slate-700/70 bg-slate-950/80 p-3">
          <svg ref={svgRef} className="h-64 w-full" />
        </div>
      </div>
    </div>
  );
}

