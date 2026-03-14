'use client';

import { useMemo, useState, useCallback, useRef, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { motion, AnimatePresence } from 'framer-motion';

const CATEGORIES = [
  'coding',
  'writing',
  'image',
  'video',
  'voice',
  'productivity',
  'research',
  'design',
  'marketing',
  'startup',
];

const CATEGORY_COLORS: Record<string, string> = {
  coding: '#6366f1',
  writing: '#f59e0b',
  image: '#8b5cf6',
  video: '#ec4899',
  voice: '#14b8a6',
  productivity: '#10b981',
  research: '#3b82f6',
  design: '#f97316',
  marketing: '#eab308',
  startup: '#06b6d4',
};

const CATEGORY_LABELS: Record<string, string> = {
  coding: 'Coding',
  writing: 'Writing',
  image: 'Image',
  video: 'Video',
  voice: 'Voice',
  productivity: 'Productivity',
  research: 'Research',
  design: 'Design',
  marketing: 'Marketing',
  startup: 'Startup',
};

type AgentNode = {
  id: string;
  name: string;
  description: string;
  category: string;
  tags: string[];
  websiteUrl?: string;
  x: number;
  y: number;
};

type CategoryNode = {
  key: string;
  label: string;
  x: number;
  y: number;
  agents: AgentNode[];
};

function normalizeUrl(url: string): string {
  const t = (url || '').trim();
  if (!t) return '';
  if (/^https?:\/\//i.test(t)) return t;
  return `https://${t}`;
}

async function fetchAgents(): Promise<AgentNode[]> {
  try {
    const res = await fetch('/api/agents?limit=120');
    if (!res.ok) return [];
    const { data } = await res.json();
    if (!Array.isArray(data)) return [];
    return data.map(
      (a: {
        id: string;
        name: string;
        description?: string;
        category?: string;
        tags?: string[];
        websiteUrl?: string;
      }) => ({
        id: a.id,
        name: a.name || 'Agent',
        description: a.description || '',
        category: (a.category || 'productivity').toLowerCase().trim(),
        tags: Array.isArray(a.tags) ? a.tags : [],
        websiteUrl: a.websiteUrl,
        x: 0,
        y: 0,
      })
    );
  } catch {
    return [];
  }
}

function computeLayout(
  agents: AgentNode[],
  width: number,
  height: number
): { center: { x: number; y: number }; categories: CategoryNode[] } {
  const cx = width / 2;
  const cy = height / 2;
  const categoryRadius = Math.min(width, height) * 0.28;
  const agentRingRadius = Math.min(width, height) * 0.12;

  const byCategory = new Map<string, AgentNode[]>();
  agents.forEach((a) => {
    const cat = CATEGORIES.includes(a.category as (typeof CATEGORIES)[number]) ? a.category : 'productivity';
    if (!byCategory.has(cat)) byCategory.set(cat, []);
    byCategory.get(cat)!.push(a);
  });

  const categories: CategoryNode[] = [];
  const step = (2 * Math.PI) / CATEGORIES.length;
  CATEGORIES.forEach((key, i) => {
    const list = byCategory.get(key) ?? [];
    const angle = i * step - Math.PI / 2;
    const catX = cx + categoryRadius * Math.cos(angle);
    const catY = cy + categoryRadius * Math.sin(angle);

    const agentCount = list.length;
    const agentStep = agentCount <= 1 ? 0 : (2 * Math.PI) / agentCount;
    list.forEach((agent, j) => {
      const a = agentCount <= 1 ? 0 : j * agentStep - Math.PI / 2;
      agent.x = catX + agentRingRadius * Math.cos(a);
      agent.y = catY + agentRingRadius * Math.sin(a);
    });

    categories.push({
      key,
      label: CATEGORY_LABELS[key] ?? key,
      x: catX,
      y: catY,
      agents: list,
    });
  });

  return { center: { x: cx, y: cy }, categories };
}

function AgentPanel({
  agent,
  onClose,
}: {
  agent: AgentNode;
  onClose: () => void;
}) {
  const [speaking, setSpeaking] = useState(false);
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);

  const startVoice = useCallback(() => {
    if (typeof window === 'undefined' || !window.speechSynthesis) return;
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(agent.description || agent.name);
    u.rate = 0.95;
    u.onstart = () => setSpeaking(true);
    u.onend = () => setSpeaking(false);
    u.onerror = () => setSpeaking(false);
    utteranceRef.current = u;
    window.speechSynthesis.speak(u);
  }, [agent.description, agent.name]);

  const stopVoice = useCallback(() => {
    if (typeof window === 'undefined' || !window.speechSynthesis) return;
    window.speechSynthesis.cancel();
    setSpeaking(false);
  }, []);

  useEffect(() => {
    startVoice();
    return () => stopVoice();
  }, [startVoice, stopVoice]);

  const visitUrl = normalizeUrl(agent.websiteUrl || '');

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 8 }}
      transition={{ duration: 0.25, ease: 'easeOut' }}
      className="fixed bottom-6 left-1/2 z-50 w-full max-w-md -translate-x-1/2 rounded-2xl border border-slate-600/80 bg-slate-900/98 p-5 shadow-2xl backdrop-blur"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <h3 className="text-lg font-semibold text-white">{agent.name}</h3>
          <p className="mt-1 text-xs font-medium uppercase tracking-wide text-indigo-400">
            {CATEGORY_LABELS[agent.category] ?? agent.category}
          </p>
          {agent.description && (
            <p className="mt-2 line-clamp-3 text-sm text-slate-400">{agent.description}</p>
          )}
          {agent.tags?.length > 0 && (
            <div className="mt-2 flex flex-wrap gap-1.5">
              {agent.tags.slice(0, 6).map((t) => (
                <span
                  key={t}
                  className="rounded-md bg-slate-700/80 px-2 py-0.5 text-xs text-slate-300"
                >
                  {t}
                </span>
              ))}
            </div>
          )}
        </div>
        <button
          type="button"
          onClick={onClose}
          className="shrink-0 rounded-lg p-1.5 text-slate-400 hover:bg-slate-700/80 hover:text-white"
          aria-label="Close panel"
        >
          <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-2">
        {visitUrl ? (
          <a
            href={visitUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-indigo-500"
          >
            Visit Agent
          </a>
        ) : (
          <span className="inline-flex items-center gap-2 rounded-xl border border-slate-600 bg-slate-800/60 px-4 py-2.5 text-sm font-medium text-slate-500">
            Visit Agent
          </span>
        )}
        <button
          type="button"
          onClick={speaking ? stopVoice : startVoice}
          className="inline-flex items-center gap-2 rounded-xl border border-slate-600 bg-slate-800 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:border-slate-500 hover:bg-slate-700"
        >
          {speaking ? (
            <>
              <span className="relative flex h-4 w-4 items-center justify-center">
                <span className="absolute h-4 w-4 animate-ping rounded-full bg-amber-400/60" />
                <svg className="h-4 w-4 text-amber-400" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z" />
                </svg>
              </span>
              Stop
            </>
          ) : (
            <>
              <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 24 24">
                <path d="M3 9v6h4l5 5V4L7 9H3zm13.5 3c0-1.77-1.02-3.29-2.5-4.03v8.05c1.48-.73 2.5-2.25 2.5-4.02zM14 3.23v2.06c2.89.86 5 3.54 5 6.71s-2.11 5.85-5 6.71v2.06c4.01-.91 7-4.49 7-8.77s-2.99-7.86-7-8.77z" />
              </svg>
              Listen
            </>
          )}
        </button>
      </div>
    </motion.div>
  );
}

export function AIEcosystemViz() {
  const [tooltip, setTooltip] = useState<{
    x: number;
    y: number;
    name: string;
    description: string;
  } | null>(null);
  const [selectedAgent, setSelectedAgent] = useState<AgentNode | null>(null);
  const [hoveredAgentId, setHoveredAgentId] = useState<string | null>(null);
  const [size, setSize] = useState({ width: 920, height: 580 });
  const containerRef = useRef<HTMLDivElement>(null);

  const { data: agents = [], isLoading } = useQuery({
    queryKey: ['agents-ecosystem'],
    queryFn: fetchAgents,
  });

  const layout = useMemo(
    () => (agents.length ? computeLayout(agents, size.width, size.height) : null),
    [agents, size.width, size.height]
  );

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const ro = new ResizeObserver((entries) => {
      const { width, height } = entries[0]?.contentRect ?? { width: 920, height: 580 };
      setSize((s) => (s.width === width && s.height === height ? s : { width, height }));
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const handleAgentClick = useCallback((agent: AgentNode) => {
    setSelectedAgent(agent);
  }, []);

  if (isLoading) {
    return (
      <div className="flex min-h-[520px] w-full items-center justify-center rounded-2xl border border-slate-700/50 bg-slate-900/30">
        <div className="h-10 w-10 animate-spin rounded-full border-2 border-indigo-500 border-t-transparent" />
      </div>
    );
  }

  if (!layout || !agents.length) {
    return (
      <div className="flex min-h-[520px] w-full items-center justify-center rounded-2xl border border-slate-700/50 bg-slate-900/30 text-slate-400">
        No agents to display. Add agents in the Developer Dashboard.
      </div>
    );
  }

  const { center, categories } = layout;
  const allAgentNodes = categories.flatMap((c) => c.agents);

  return (
    <div ref={containerRef} className="relative w-full overflow-hidden rounded-2xl border border-slate-700/50 bg-slate-900/30">
      <svg
        viewBox={`0 0 ${size.width} ${size.height}`}
        className="h-full w-full min-h-[520px]"
            onMouseLeave={() => {
              setTooltip(null);
              setHoveredAgentId(null);
            }}
      >
        <defs>
          <filter id="ecosystem-glow">
            <feGaussianBlur stdDeviation="2" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        <defs>
          <linearGradient id="ecosystem-line-gradient" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#6366f1" stopOpacity={0.6} />
            <stop offset="100%" stopColor="#94a3b8" stopOpacity={0.4} />
          </linearGradient>
        </defs>

        {/* Lines: center -> categories */}
        <g className="ecosystem-lines">
          {categories.map((cat, i) => (
            <motion.line
              key={`center-${cat.key}`}
              x1={center.x}
              y1={center.y}
              x2={cat.x}
              y2={cat.y}
              stroke="url(#ecosystem-line-gradient)"
              strokeWidth={1.2}
              strokeOpacity={0.5}
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.5 }}
              transition={{ delay: 0.1 + i * 0.03, duration: 0.4 }}
            />
          ))}
        </g>

        {/* Lines: category -> agents */}
        {categories.map((cat) =>
          cat.agents.map((agent, j) => (
            <motion.line
              key={`${cat.key}-${agent.id}`}
              x1={cat.x}
              y1={cat.y}
              x2={agent.x}
              y2={agent.y}
              stroke="#475569"
              strokeWidth={1}
              strokeOpacity={0.35}
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.35 }}
              transition={{ delay: 0.2 + j * 0.02, duration: 0.35 }}
            />
          ))
        )}

        {/* Center node: AIHub */}
        <motion.g
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.35 }}
          transform={`translate(${center.x}, ${center.y})`}
        >
          <circle
            r={32}
            fill="#312e81"
            stroke="#6366f1"
            strokeWidth={2}
            className="ecosystem-node-pulse"
          />
          <text
            textAnchor="middle"
            dy="0.35em"
            fill="#e0e7ff"
            className="text-sm font-semibold"
          >
            AIHub
          </text>
        </motion.g>

        {/* Category nodes */}
        {categories.map((cat, i) => (
          <motion.g
            key={cat.key}
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.08 + i * 0.04, duration: 0.3 }}
            transform={`translate(${cat.x}, ${cat.y})`}
            className="cursor-default"
          >
            <circle
              r={22}
              fill={CATEGORY_COLORS[cat.key] ?? '#475569'}
              fillOpacity={0.9}
              stroke="#e2e8f0"
              strokeWidth={1.5}
              className="ecosystem-node-pulse"
            />
            <text
              textAnchor="middle"
              dy="0.35em"
              fill="#fff"
              className="text-xs font-medium"
            >
              {cat.label}
            </text>
          </motion.g>
        ))}

        {/* Agent nodes */}
        {allAgentNodes.map((agent, i) => (
          <motion.g
            key={agent.id}
            initial={{ opacity: 0, scale: 0.6 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.15 + i * 0.015, duration: 0.28 }}
            transform={`translate(${agent.x}, ${agent.y})`}
            className="cursor-pointer"
            onMouseEnter={(e) => {
              setHoveredAgentId(agent.id);
              const rect = (e.currentTarget as SVGElement).ownerSVGElement?.getBoundingClientRect();
              if (rect)
                setTooltip({
                  x: e.clientX - rect.left,
                  y: e.clientY - rect.top,
                  name: agent.name,
                  description: agent.description ? agent.description.slice(0, 140) + (agent.description.length > 140 ? '...' : '') : '',
                });
            }}
            onMouseMove={(e) => {
              const rect = (e.currentTarget as SVGElement).ownerSVGElement?.getBoundingClientRect();
              if (rect && tooltip)
                setTooltip((t) => (t ? { ...t, x: e.clientX - rect.left, y: e.clientY - rect.top } : null));
            }}
            onMouseLeave={() => { setTooltip(null); setHoveredAgentId(null); }}
            onClick={() => handleAgentClick(agent)}
          >
            <circle
              r={hoveredAgentId === agent.id ? 16 : 12}
              fill={CATEGORY_COLORS[agent.category] ?? '#64748b'}
              stroke="#cbd5e1"
              strokeWidth={1.5}
              className="ecosystem-agent-node"
            />
          </motion.g>
        ))}
      </svg>

      {/* Tooltip */}
      {tooltip && (
        <div
          className="pointer-events-none absolute z-10 max-w-[240px] rounded-lg border border-slate-600/80 bg-slate-900/95 px-3 py-2 shadow-xl"
          style={{
            left: Math.min(tooltip.x + 10, size.width - 250),
            top: Math.min(tooltip.y + 10, size.height - 100),
          }}
        >
          <p className="text-sm font-semibold text-white">{tooltip.name}</p>
          {tooltip.description && (
            <p className="mt-1 line-clamp-2 text-xs text-slate-400">{tooltip.description}</p>
          )}
        </div>
      )}

      {/* Floating panel */}
      <AnimatePresence>
        {selectedAgent && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-40 bg-black/40"
              onClick={() => setSelectedAgent(null)}
              aria-hidden
            />
            <AgentPanel agent={selectedAgent} onClose={() => setSelectedAgent(null)} />
          </>
        )}
      </AnimatePresence>

      <style jsx>{`
        .ecosystem-node-pulse {
          animation: ecosystem-pulse 3s ease-in-out infinite;
        }
        .ecosystem-agent-node {
          transition: filter 0.15s ease;
        }
        .ecosystem-agent-node:hover {
          filter: brightness(1.15);
        }
        @keyframes ecosystem-pulse {
          0%,
          100% {
            opacity: 1;
            transform: scale(1);
          }
          50% {
            opacity: 0.92;
            transform: scale(1.03);
          }
        }
      `}</style>
    </div>
  );
}
