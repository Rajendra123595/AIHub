'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { motion, AnimatePresence } from 'framer-motion';
import type { Agent } from '@/types/agent';
import { PerformanceRadar } from './PerformanceRadar';
import { PerformanceBars } from './PerformanceBars';
import { AILoadingDots } from '@/components/ui/AILoadingDots';
import { ConfidenceBar } from '@/components/ui/ConfidenceBar';

type RunResult = {
  agentId: string;
  name: string;
  category: string;
  response: string;
  metrics: {
    length: number; // normalized 0-1
    time: number; // normalized 0-1
    creativity: number; // 0-1
    relevance: number; // 0-1
    rawLength: number;
    rawTimeMs: number;
  };
};

async function fetchAgents(): Promise<Agent[]> {
  const res = await fetch('/api/agents?limit=30');
  if (!res.ok) return [];
  const { data } = await res.json();
  return Array.isArray(data) ? (data as Agent[]) : [];
}

async function runChallenge(
  agentIds: string[],
  prompt: string
): Promise<{ results: RunResult[] }> {
  const res = await fetch('/api/performance-lab/run', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ agentIds, prompt }),
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error || 'Challenge run failed');
  }
  return res.json();
}

export function AgentPerformanceLab() {
  const { data: agents = [], isLoading } = useQuery({
    queryKey: ['agents', 'performance-lab'],
    queryFn: fetchAgents,
  });

  const [selectedAgentIds, setSelectedAgentIds] = useState<string[]>([]);
  const [prompt, setPrompt] = useState(
    'Write a creative marketing slogan for a new AI productivity tool that helps developers ship faster.'
  );
  const [running, setRunning] = useState(false);
  const [results, setResults] = useState<RunResult[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [speaking, setSpeaking] = useState(false);

  const toggleAgent = (id: string) => {
    setSelectedAgentIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const handleRun = async () => {
    if (!prompt.trim() || selectedAgentIds.length === 0) return;
    setRunning(true);
    setError(null);
    try {
      const { results } = await runChallenge(selectedAgentIds, prompt);
      setResults(results);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Challenge run failed');
    } finally {
      setRunning(false);
    }
  };

  const speakSummary = () => {
    if (typeof window === 'undefined' || results.length === 0) return;
    try {
      window.speechSynthesis.cancel();
      const best = [...results].sort(
        (a, b) =>
          b.metrics.creativity +
          b.metrics.relevance -
          (a.metrics.creativity + a.metrics.relevance)
      )[0];
      const text =
        `Here is a summary of the performance lab.\n` +
        `We evaluated ${results.length} agents on the challenge.\n` +
        `The strongest overall performer was ${best.name} in the ${best.category} category.\n` +
        `Creativity and relevance scores vary between agents, so pick the one that best matches your use case.`;
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 1;
      utterance.pitch = 1;
      utterance.onend = () => setSpeaking(false);
      utterance.onerror = () => setSpeaking(false);
      setSpeaking(true);
      window.speechSynthesis.speak(utterance);
    } catch {
      setSpeaking(false);
    }
  };

  const stopSpeaking = () => {
    if (typeof window === 'undefined') return;
    try {
      window.speechSynthesis.cancel();
    } catch {
      // ignore
    }
    setSpeaking(false);
  };

  const metricRadarData = results.map((r) => ({
    agentName: r.name,
    metrics: {
      length: r.metrics.length,
      time: 1 - r.metrics.time, // shorter time = better
      creativity: r.metrics.creativity,
      relevance: r.metrics.relevance,
    },
  }));

  const barData = results.map((r) => ({
    agentName: r.name,
    length: r.metrics.rawLength,
    time: r.metrics.rawTimeMs,
  }));

  return (
    <div className="space-y-8">
      <header className="flex flex-col gap-2 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-white">AI Agent Performance Lab</h1>
          <p className="mt-1 text-sm text-slate-400">
            Benchmark multiple AI agents on the same challenge, compare their responses, and visualize performance.
          </p>
        </div>
      </header>

      <section className="grid gap-6 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1.6fr)] items-start">
        {/* Left: selection + prompt */}
        <div className="space-y-4">
          <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4">
            <h2 className="text-sm font-semibold text-white mb-2">
              1. Pick agents
            </h2>
            {isLoading ? (
              <p className="text-xs text-slate-500">Loading agents...</p>
            ) : agents.length === 0 ? (
              <p className="text-xs text-slate-500">
                No published agents found. Add agents in the Developer Dashboard first.
              </p>
            ) : (
              <div className="flex flex-wrap gap-2 max-h-40 overflow-y-auto">
                {agents.map((agent) => {
                  const selected = selectedAgentIds.includes(agent.id);
                  return (
                    <button
                      key={agent.id}
                      type="button"
                      onClick={() => toggleAgent(agent.id)}
                      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs ${
                        selected
                          ? 'bg-indigo-600 text-white'
                          : 'bg-slate-800 text-slate-200 hover:bg-slate-700'
                      }`}
                    >
                      <span className="truncate max-w-[140px]">{agent.name}</span>
                      {selected && <span>✓</span>}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4 space-y-3">
            <h2 className="text-sm font-semibold text-white">
              2. Challenge prompt
            </h2>
            <textarea
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              rows={4}
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-100 focus:border-indigo-500 focus:outline-none"
              placeholder="Describe the challenge you want all agents to solve..."
            />
            <button
              type="button"
              onClick={handleRun}
              disabled={running || !prompt.trim() || selectedAgentIds.length === 0}
              className="btn-primary-ai inline-flex items-center justify-center rounded-lg px-4 py-2 text-sm font-medium text-white disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:transform-none"
            >
              {running ? 'Running challenge...' : 'Run challenge'}
            </button>
            {error && <p className="text-xs text-rose-400 mt-1">{error}</p>}
          </div>
        </div>

        {/* Right: results + charts */}
        <div className="space-y-4">
          <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-4">
            <div className="mb-2 flex items-center justify-between">
              <h2 className="text-sm font-semibold text-white">
                3. Responses
              </h2>
              {results.length > 0 && (
                <span className="text-[11px] text-slate-500">
                  {results.length} agent
                  {results.length === 1 ? '' : 's'} evaluated
                </span>
              )}
            </div>
            {running && results.length === 0 ? (
              <div className="flex min-h-[120px] items-center justify-center py-6">
                <AILoadingDots text="AI analyzing your request..." />
              </div>
            ) : results.length === 0 ? (
              <p className="text-xs text-[#9AA4B2]">
                Run a challenge to see how agents respond.
              </p>
            ) : (
              <div className="space-y-3 max-h-72 overflow-y-auto">
                <AnimatePresence>
                  {results.map((r, idx) => (
                    <motion.div
                      key={r.agentId}
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, y: 6 }}
                      transition={{ duration: 0.35, delay: idx * 0.1 }}
                      className="rounded-xl border border-[rgba(255,255,255,0.06)] bg-[#121826] p-3 text-xs text-[#F5F7FA] shadow-[0_0_20px_rgba(79,140,255,0.08)]"
                    >
                      <div className="mb-1 flex items-center justify-between gap-2">
                        <div>
                          <p className="text-[13px] font-semibold text-[#F5F7FA]">
                            {r.name}
                          </p>
                          <p className="text-[11px] text-[#9AA4B2]">
                            {r.category}
                          </p>
                        </div>
                        <div className="text-[10px] text-[#9AA4B2] text-right">
                          <p>Len: {r.metrics.rawLength}</p>
                          <p>Time: {Math.round(r.metrics.rawTimeMs)} ms</p>
                        </div>
                      </div>
                      <p className="mt-1 whitespace-pre-wrap text-[11px] text-[#9AA4B2]">
                        {r.response}
                      </p>
                      <div className="mt-3">
                        <ConfidenceBar
                          value={(r.metrics.creativity + r.metrics.relevance) / 2}
                          label="Confidence"
                        />
                      </div>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
            )}
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-4 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-white">
                4. Performance metrics
              </h2>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={speakSummary}
                  disabled={results.length === 0}
                  className="inline-flex items-center gap-1 rounded-lg bg-slate-800 px-2.5 py-1 text-[11px] font-medium text-slate-100 hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {speaking && (
                    <motion.span
                      className="inline-block h-2 w-2 rounded-full bg-emerald-400"
                      animate={{ opacity: [0.4, 1, 0.4], scale: [1, 1.25, 1] }}
                      transition={{ duration: 1, repeat: Infinity, ease: 'easeInOut' }}
                    />
                  )}
                  <span>🔊 Explain</span>
                </button>
                <button
                  type="button"
                  onClick={stopSpeaking}
                  className="inline-flex items-center gap-1 rounded-lg bg-slate-900 px-2.5 py-1 text-[11px] font-medium text-slate-300 hover:bg-slate-800"
                >
                  ⛔ Stop
                </button>
              </div>
            </div>

            {results.length === 0 ? (
              <p className="text-xs text-slate-500">
                After running a challenge, you&apos;ll see radar and bar charts comparing agents here.
              </p>
            ) : (
              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <p className="mb-2 text-xs text-slate-400">
                    Radar chart: length, latency (inverted), creativity, relevance.
                  </p>
                  <PerformanceRadar data={metricRadarData} />
                </div>
                <div>
                  <p className="mb-2 text-xs text-slate-400">
                    Bar chart: raw response length.
                  </p>
                  <PerformanceBars data={barData} />
                </div>
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}

