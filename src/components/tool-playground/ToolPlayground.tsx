'use client';

import { useEffect, useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { motion, AnimatePresence } from 'framer-motion';
import type { Agent } from '@/types/agent';

type ComparisonState = {
  a: Agent | null;
  b: Agent | null;
  text: string | null;
  loading: boolean;
  error: string | null;
};

type PolarNode = {
  agent: Agent;
  angle: number;
  radius: number;
};

type TooltipState = {
  x: number;
  y: number;
  name: string;
  description: string;
} | null;

async function fetchAgents(): Promise<Agent[]> {
  const res = await fetch('/api/agents?limit=50');
  if (!res.ok) return [];
  const { data } = await res.json();
  return Array.isArray(data) ? (data as Agent[]) : [];
}

async function compareAgents(aId: string, bId: string) {
  const res = await fetch('/api/tool-playground/compare', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ aId, bId }),
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error || 'Comparison failed');
  }
  return (await res.json()) as {
    comparison: string;
  };
}

function speak(text: string) {
  if (typeof window === 'undefined' || !text) return;
  try {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    window.speechSynthesis.speak(utterance);
  } catch {
    // ignore
  }
}

function stopSpeaking() {
  if (typeof window === 'undefined') return;
  try {
    window.speechSynthesis.cancel();
  } catch {
    // ignore
  }
}

const CATEGORY_RING_COLORS: Record<string, string> = {
  coding: 'border-indigo-400/80',
  writing: 'border-amber-400/80',
  image: 'border-violet-400/80',
  productivity: 'border-emerald-400/80',
};

function categoryRingClass(category?: string): string {
  const key = (category || '').toLowerCase();
  return CATEGORY_RING_COLORS[key] ?? 'border-slate-500/60';
}

export function ToolPlayground() {
  const { data: agents = [], isLoading } = useQuery({
    queryKey: ['agents', 'tool-playground'],
    queryFn: fetchAgents,
  });

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [dragSourceId, setDragSourceId] = useState<string | null>(null);
  const [comparison, setComparison] = useState<ComparisonState>({
    a: null,
    b: null,
    text: null,
    loading: false,
    error: null,
  });
  const [tooltip, setTooltip] = useState<TooltipState>(null);
  const [speakingComparison, setSpeakingComparison] = useState(false);

  const agentMap = useMemo(
    () => new Map<string, Agent>(agents.map((a) => [a.id, a])),
    [agents]
  );

  const selectedAgent = selectedId ? agentMap.get(selectedId) ?? null : null;

  useEffect(() => {
    if (!selectedAgent) stopSpeaking();
  }, [selectedAgent]);

  useEffect(() => {
    // Stop comparison speech when comparison text changes or component unmounts
    return () => {
      if (typeof window !== 'undefined') {
        try {
          window.speechSynthesis.cancel();
        } catch {
          // ignore
        }
      }
      setSpeakingComparison(false);
    };
  }, [comparison.text]);

  const nodes: PolarNode[] = useMemo(() => {
    const max = Math.min(agents.length, 80);
    if (!max) return [];
    const baseRadius = 120;
    const jitter = 20;
    return agents.slice(0, max).map((agent, idx) => {
      const t = (idx / max) * Math.PI * 2;
      const radius = baseRadius + (Math.random() - 0.5) * jitter;
      return { agent, angle: t, radius };
    });
  }, [agents]);

  const handleCompare = async (aId: string, bId: string) => {
    if (aId === bId) return;
    const a = agentMap.get(aId) ?? null;
    const b = agentMap.get(bId) ?? null;
    setComparison({
      a,
      b,
      text: null,
      loading: true,
      error: null,
    });
    try {
      const result = await compareAgents(aId, bId);
      setComparison({
        a,
        b,
        text: result.comparison,
        loading: false,
        error: null,
      });
    } catch (e) {
      setComparison((prev) => ({
        ...prev,
        loading: false,
        error: e instanceof Error ? e.message : 'Comparison failed',
      }));
    }
  };

  // Positions for comparison line
  const compareLine = useMemo(() => {
    if (!comparison.a || !comparison.b) return null;
    const aNode = nodes.find((n) => n.agent.id === comparison.a!.id);
    const bNode = nodes.find((n) => n.agent.id === comparison.b!.id);
    if (!aNode || !bNode) return null;
    const center = { x: 200, y: 200 };
    const ax = center.x + aNode.radius * Math.cos(aNode.angle);
    const ay = center.y + aNode.radius * Math.sin(aNode.angle);
    const bx = center.x + bNode.radius * Math.cos(bNode.angle);
    const by = center.y + bNode.radius * Math.sin(bNode.angle);
    return { ax, ay, bx, by };
  }, [comparison.a, comparison.b, nodes]);

  return (
    <div className="space-y-8">
      <header className="flex flex-col gap-2 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-white">AI Tool Playground</h1>
          <p className="mt-1 text-sm text-slate-400">
            Explore AI agents in a circular ecosystem. Hover to inspect, click for details, and drag one tool onto another to compare them.
          </p>
        </div>
      </header>

      <section className="grid gap-8 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)] items-start">
        {/* Radial playground */}
        <div className="relative flex items-center justify-center">
          <div className="relative h-[420px] w-[420px] rounded-full border border-slate-800/80 bg-gradient-to-br from-slate-950 via-slate-950 to-slate-900 shadow-[0_0_80px_rgba(15,23,42,1)] overflow-visible">
            {/* animated comparison line */}
            {compareLine && (
              <svg
                className="pointer-events-none absolute inset-0"
                width={400}
                height={400}
                viewBox="0 0 400 400"
              >
                <motion.line
                  x1={compareLine.ax}
                  y1={compareLine.ay}
                  x2={compareLine.bx}
                  y2={compareLine.by}
                  stroke="url(#cmpGradient)"
                  strokeWidth={2}
                  initial={{ opacity: 0, strokeDasharray: '4 8', strokeDashoffset: 40 }}
                  animate={{ opacity: 0.7, strokeDashoffset: 0 }}
                  transition={{ duration: 0.6, ease: 'easeOut' }}
                />
                <defs>
                  <linearGradient id="cmpGradient" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#6366f1" />
                    <stop offset="100%" stopColor="#22c55e" />
                  </linearGradient>
                </defs>
              </svg>
            )}

            {/* center node */}
            <div className="absolute left-1/2 top-1/2 flex h-24 w-24 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-indigo-400/60 bg-slate-950/90 shadow-[0_0_40px_rgba(79,70,229,0.7)]">
              <div className="text-center">
                <p className="text-xs font-semibold tracking-tight text-slate-200">
                  AI
                  <span className="text-indigo-400">Hub</span>
                </p>
                <p className="mt-1 text-[10px] text-slate-500">
                  Tool ecosystem
                </p>
              </div>
            </div>

            {/* agent nodes */}
            <AnimatePresence>
              {!isLoading &&
                nodes.map(({ agent, angle, radius }, index) => {
                  const center = { x: 200, y: 200 };
                  const x = center.x + radius * Math.cos(angle);
                  const y = center.y + radius * Math.sin(angle);
                  const isSelected = selectedId === agent.id;

                  return (
                    <motion.button
                      key={agent.id}
                      type="button"
                      initial={{ opacity: 0, scale: 0.8, y: 8 }}
                      animate={{ opacity: 1, scale: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.8, y: 8 }}
                      transition={{ duration: 0.25, delay: index * 0.01 }}
                      whileHover={{ scale: 1.06 }}
                      style={{
                        position: 'absolute',
                        left: x,
                        top: y,
                        transform: 'translate(-50%, -50%)',
                      }}
                      className={`group flex h-16 w-16 items-center justify-center rounded-full border-2 bg-slate-900/90 text-xs font-medium text-slate-100 shadow-[0_0_18px_rgba(15,23,42,0.9)] ${categoryRingClass(
                        agent.category
                      )} ${isSelected ? 'ring-2 ring-indigo-400/80' : 'ring-0'}`}
                      onClick={() => setSelectedId(agent.id)}
                      onMouseEnter={() =>
                        setTooltip({
                          x,
                          y,
                          name: agent.name,
                          description: agent.description,
                        })
                      }
                      onMouseLeave={() => setTooltip(null)}
                      draggable
                      onDragStart={() => setDragSourceId(agent.id)}
                      onDragEnd={() => setDragSourceId(null)}
                      onDragOver={(e) => {
                        if (dragSourceId && dragSourceId !== agent.id) {
                          e.preventDefault();
                        }
                      }}
                      onDrop={(e) => {
                        e.preventDefault();
                        if (dragSourceId && dragSourceId !== agent.id) {
                          handleCompare(dragSourceId, agent.id);
                        }
                      }}
                    >
                      <motion.div
                        className="flex h-11 w-11 items-center justify-center rounded-full bg-slate-950/90"
                        animate={{
                          y: [0, -2, 0],
                        }}
                        transition={{
                          duration: 3.2,
                          repeat: Infinity,
                          delay: index * 0.12,
                          ease: 'easeInOut',
                        }}
                      >
                        <span className="text-[10px] leading-tight text-center line-clamp-2">
                          {agent.name}
                        </span>
                      </motion.div>
                      <span className="pointer-events-none absolute inset-0 rounded-full bg-indigo-500/0 blur-lg transition-opacity duration-300 group-hover:bg-indigo-500/20" />
                    </motion.button>
                  );
                })}
            </AnimatePresence>

            {/* loading ring */}
            {isLoading && (
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="h-10 w-10 animate-spin rounded-full border-2 border-indigo-500 border-t-transparent" />
              </div>
            )}

            {/* tooltip */}
            {tooltip && (
              <div
                className="pointer-events-none absolute z-20 max-w-xs rounded-xl border border-slate-700 bg-slate-900/95 px-3 py-2 text-left shadow-xl"
                style={{
                  left: tooltip.x,
                  top: tooltip.y - 40,
                  transform: 'translate(-50%, -100%)',
                }}
              >
                <p className="text-xs font-semibold text-slate-50">
                  {tooltip.name}
                </p>
                <p className="mt-1 text-[11px] text-slate-400 line-clamp-3">
                  {tooltip.description}
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Side panels */}
        <div className="space-y-4">
          {/* Selected tool panel */}
          <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-4">
            <h2 className="text-sm font-semibold text-white mb-2">
              Selected tool
            </h2>
            {selectedAgent ? (
              <motion.div
                key={selectedAgent.id}
                initial={{ opacity: 0, y: 4, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ duration: 0.2, ease: 'easeOut' }}
                className="space-y-4 text-[16px] leading-[1.6] text-slate-100"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-lg font-semibold text-white">
                      {selectedAgent.name}
                    </p>
                    <span className="inline-flex items-center rounded-full bg-slate-800/80 px-2.5 py-0.5 text-xs text-slate-200 mt-1">
                      {selectedAgent.category}
                    </span>
                  </div>
                  <div className="text-right text-xs text-slate-300">
                    <p className="inline-flex items-center rounded-full bg-slate-800/80 px-2 py-0.5">
                      ★ {selectedAgent.rating.toFixed(1)}
                    </p>
                    <p className="mt-1 text-[11px] text-slate-500">
                      {selectedAgent.reviewCount} review
                      {selectedAgent.reviewCount === 1 ? '' : 's'}
                    </p>
                  </div>
                </div>

                <div className="space-y-1">
                  <p className="font-semibold text-slate-100">Description</p>
                  <p className="text-[15px] text-slate-200">
                    {selectedAgent.description}
                  </p>
                </div>

                <div className="space-y-1">
                  <p className="font-semibold text-slate-100">Best for</p>
                  <ul className="ml-4 list-disc text-[15px] text-slate-200">
                    {(selectedAgent.tags.length
                      ? selectedAgent.tags
                      : ['general tasks']
                    ).map((tag) => (
                      <li key={tag}>{tag}</li>
                    ))}
                  </ul>
                </div>

                {selectedAgent.tags.length > 0 && (
                  <div className="space-y-1">
                    <p className="font-semibold text-slate-100">Tags</p>
                    <div className="flex flex-wrap gap-1.5">
                      {selectedAgent.tags.map((tag) => (
                        <span
                          key={tag}
                          className="rounded-full bg-slate-800/80 px-2.5 py-0.5 text-[11px] text-slate-200"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                <div className="mt-2 flex gap-2">
                  <button
                    type="button"
                    onClick={() => speak(selectedAgent.description)}
                    className="inline-flex flex-1 items-center justify-center rounded-lg bg-slate-800 px-3 py-2 text-xs font-medium text-slate-100 hover:bg-slate-700"
                  >
                    🔊 Listen
                  </button>
                  <button
                    type="button"
                    onClick={stopSpeaking}
                    className="inline-flex items-center justify-center rounded-lg bg-slate-900 px-3 py-2 text-xs font-medium text-slate-300 hover:bg-slate-800"
                  >
                    Stop
                  </button>
                  <a
                    href={`/discover/${selectedAgent.id}`}
                    className="inline-flex items-center justify-center rounded-lg bg-indigo-600 px-3 py-2 text-xs font-medium text-white hover:bg-indigo-500"
                  >
                    🔍 Explore
                  </a>
                </div>
              </motion.div>
            ) : (
              <p className="text-xs text-slate-500">
                Click a node in the circle to inspect a tool. Drag one node onto another to compare them.
              </p>
            )}
          </div>

          {/* Comparison panel */}
          <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-4">
            <h2 className="text-sm font-semibold text-white mb-2">
              Comparison
            </h2>
            {comparison.loading ? (
              <div className="flex items-center gap-2 text-sm text-slate-300">
                <div className="h-3 w-3 animate-spin rounded-full border border-indigo-500 border-t-transparent" />
                Generating comparison with Gemini...
              </div>
            ) : comparison.error ? (
              <p className="text-sm text-rose-400">{comparison.error}</p>
            ) : comparison.a && comparison.b && comparison.text ? (
              <div className="space-y-3 text-slate-100 text-[16px] leading-relaxed">
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div className="rounded-xl border border-slate-700 bg-slate-900/90 p-2">
                    <p className="font-semibold truncate">
                      {comparison.a.name}
                    </p>
                    <p className="text-slate-400 mt-0.5 text-[11px]">
                      {comparison.a.category}
                    </p>
                  </div>
                  <div className="rounded-xl border border-slate-700 bg-slate-900/90 p-2">
                    <p className="font-semibold truncate">
                      {comparison.b.name}
                    </p>
                    <p className="text-slate-400 mt-0.5 text-[11px]">
                      {comparison.b.category}
                    </p>
                  </div>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs text-slate-400">
                    Gemini comparison
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        if (!comparison.text) return;
                        if (typeof window === 'undefined') return;
                        try {
                          window.speechSynthesis.cancel();
                          const utterance = new SpeechSynthesisUtterance(
                            comparison.text
                          );
                          utterance.rate = 1;
                          utterance.pitch = 1;
                          utterance.onend = () => setSpeakingComparison(false);
                          utterance.onerror = () => setSpeakingComparison(false);
                          setSpeakingComparison(true);
                          window.speechSynthesis.speak(utterance);
                        } catch {
                          setSpeakingComparison(false);
                        }
                      }}
                      className="inline-flex items-center gap-1 rounded-lg bg-slate-800 px-2.5 py-1 text-[11px] font-medium text-slate-100 hover:bg-slate-700"
                    >
                      {speakingComparison && (
                        <motion.span
                          className="inline-block h-2 w-2 rounded-full bg-emerald-400"
                          animate={{ opacity: [0.4, 1, 0.4], scale: [1, 1.25, 1] }}
                          transition={{ duration: 1, repeat: Infinity, ease: 'easeInOut' }}
                        />
                      )}
                      <span>🔊 Listen</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (typeof window === 'undefined') return;
                        try {
                          window.speechSynthesis.cancel();
                        } catch {
                          // ignore
                        }
                        setSpeakingComparison(false);
                      }}
                      className="inline-flex items-center gap-1 rounded-lg bg-slate-900 px-2.5 py-1 text-[11px] font-medium text-slate-300 hover:bg-slate-800"
                    >
                      <span>⛔ Stop</span>
                    </button>
                  </div>
                </div>
                <div className="rounded-xl border border-slate-800 bg-slate-950/90 p-[18px] max-h-64 overflow-auto text-[15px] leading-[1.6] text-slate-200 space-y-3">
                  {/* naive sectioning: look for headings in the text, otherwise show raw */}
                  {comparison.text.split('\n').map((line, i) => {
                    const trimmed = line.trim();
                    if (!trimmed) return null;
                    return (
                      <p
                        key={i}
                        className={
                          trimmed.toLowerCase().includes('strength') ||
                          trimmed.toLowerCase().includes('best use') ||
                          trimmed.toLowerCase().includes('key difference')
                            ? 'font-semibold text-slate-100 mt-2'
                            : 'text-slate-200'
                        }
                      >
                        {trimmed}
                      </p>
                    );
                  })}
                </div>
              </div>
            ) : (
              <p className="text-sm text-slate-500">
                Drag one agent node onto another in the circle to generate a visual comparison.
              </p>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}

