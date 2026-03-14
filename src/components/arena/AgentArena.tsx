'use client';

import { useState, useCallback, useEffect, useRef } from 'react';
import { useQuery } from '@tanstack/react-query';
import { motion, AnimatePresence } from 'framer-motion';
import type { Agent } from '@/types/agent';

type BattlePhase = 'setup' | 'intro' | 'thinking' | 'reveal';

type RunResult = {
  agentId: string;
  name: string;
  category: string;
  response: string;
  metrics: {
    creativity: number;
    relevance: number;
    rawLength: number;
    rawTimeMs: number;
  };
};

type LogEntry = { agent: string; message: string };

async function fetchAgents(): Promise<Agent[]> {
  const res = await fetch('/api/agents?limit=50');
  if (!res.ok) return [];
  const { data } = await res.json();
  return Array.isArray(data) ? (data as Agent[]) : [];
}

async function runBattle(agentIds: string[], prompt: string): Promise<{ results: RunResult[] }> {
  const res = await fetch('/api/performance-lab/run', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ agentIds, prompt }),
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error || 'Battle failed');
  }
  return res.json();
}

// Derive clarity & usefulness from API metrics for display
function getScores(r: RunResult) {
  const creativity = r.metrics.creativity ?? 0;
  const relevance = r.metrics.relevance ?? 0;
  return {
    creativity,
    clarity: relevance,
    usefulness: (creativity + relevance) / 2,
  };
}

function getWinner(results: RunResult[]): number {
  if (results.length !== 2) return 0;
  const a = getScores(results[0]);
  const b = getScores(results[1]);
  const sumA = a.creativity + a.clarity + a.usefulness;
  const sumB = b.creativity + b.clarity + b.usefulness;
  return sumA >= sumB ? 0 : 1;
}

export function AgentArena() {
  const { data: agents = [], isLoading } = useQuery({ queryKey: ['agents', 'arena'], queryFn: fetchAgents });
  const [agentA, setAgentA] = useState<Agent | null>(null);
  const [agentB, setAgentB] = useState<Agent | null>(null);
  const [prompt, setPrompt] = useState('Write a short, catchy tagline for an AI coding assistant.');
  const [phase, setPhase] = useState<BattlePhase>('setup');
  const [logEntries, setLogEntries] = useState<LogEntry[]>([]);
  const [results, setResults] = useState<RunResult[]>([]);
  const [error, setError] = useState<string | null>(null);
  const runRef = useRef<Promise<{ results: RunResult[] }> | null>(null);

  const startBattle = useCallback(() => {
    if (!agentA || !agentB || !prompt.trim()) return;
    setError(null);
    setResults([]);
    setLogEntries([]);
    setPhase('intro');
  }, [agentA, agentB, prompt]);

  // After intro animation, go to thinking and start API call
  useEffect(() => {
    if (phase !== 'intro') return;
    const t = setTimeout(() => {
      setPhase('thinking');
      setLogEntries([{ agent: 'Agent A', message: 'Understanding problem' }]);
      const ids = [agentA!.id, agentB!.id];
      runRef.current = runBattle(ids, prompt);
      runRef.current
        .then(({ results: r }) => {
          setResults(r);
          setPhase('reveal');
        })
        .catch((e) => {
          setError(e instanceof Error ? e.message : 'Battle failed');
          setPhase('setup');
        });
    }, 2600);
    return () => clearTimeout(t);
  }, [phase, agentA, agentB, prompt]);

  // Thinking phase: append log messages while waiting
  useEffect(() => {
    if (phase !== 'thinking' || !runRef.current) return;
    const messages: LogEntry[] = [
      { agent: 'Agent B', message: 'Generating answer' },
      { agent: 'Agent A', message: 'Optimizing response' },
      { agent: 'Agent B', message: 'Finalizing output' },
    ];
    let i = 0;
    const interval = setInterval(() => {
      if (i < messages.length) {
        setLogEntries((prev) => [...prev, messages[i]]);
        i++;
      }
    }, 900);
    return () => clearInterval(interval);
  }, [phase]);

  const winnerIndex = results.length === 2 ? getWinner(results) : -1;
  const showParticles = phase === 'intro' || phase === 'thinking' || phase === 'reveal';

  return (
    <div className="relative">
      {/* Optional particle layer */}
      {showParticles && <ParticleLayer phase={phase} />}

      <header className="mb-8">
        <h1 className="text-3xl font-bold text-white">AI Agent Arena</h1>
        <p className="mt-1 text-slate-400">
          Pit two AI agents against each other. Watch the battle, then see who wins.
        </p>
      </header>

      <AnimatePresence mode="wait">
        {phase === 'setup' && (
          <motion.section
            key="setup"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="space-y-6"
          >
            <div className="grid gap-6 md:grid-cols-2">
              <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4">
                <h2 className="mb-3 text-sm font-semibold text-white">Agent A</h2>
                <select
                  value={agentA?.id ?? ''}
                  onChange={(e) => setAgentA(agents.find((a) => a.id === e.target.value) ?? null)}
                  className="w-full rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 text-slate-100"
                >
                  <option value="">Select agent</option>
                  {agents.map((a) => (
                    <option key={a.id} value={a.id}>{a.name}</option>
                  ))}
                </select>
              </div>
              <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4">
                <h2 className="mb-3 text-sm font-semibold text-white">Agent B</h2>
                <select
                  value={agentB?.id ?? ''}
                  onChange={(e) => setAgentB(agents.find((a) => a.id === e.target.value) ?? null)}
                  className="w-full rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 text-slate-100"
                >
                  <option value="">Select agent</option>
                  {agents.map((a) => (
                    <option key={a.id} value={a.id}>{a.name}</option>
                  ))}
                </select>
              </div>
            </div>
            <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4">
              <h2 className="mb-3 text-sm font-semibold text-white">Battle prompt</h2>
              <textarea
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                rows={3}
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-100 focus:border-indigo-500 focus:outline-none"
                placeholder="Enter the challenge both agents will answer..."
              />
            </div>
            <div className="flex justify-center">
              <motion.button
                type="button"
                onClick={startBattle}
                disabled={isLoading || !agentA || !agentB || !prompt.trim()}
                className="rounded-xl bg-amber-500 px-8 py-3 font-semibold text-slate-900 shadow-lg transition hover:bg-amber-400 disabled:cursor-not-allowed disabled:opacity-50"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                Start Battle
              </motion.button>
            </div>
            {error && <p className="text-center text-sm text-rose-400">{error}</p>}
          </motion.section>
        )}

        {(phase === 'intro' || phase === 'thinking' || phase === 'reveal') && agentA && agentB && (
          <motion.section
            key="battle"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="space-y-6"
          >
            {/* Battle arena: two cards + VS */}
            <div className="relative flex min-h-[320px] items-center justify-center gap-4 px-4 py-8">
              <BattleAgentCard
                agent={agentA}
                side="left"
                phase={phase}
                isThinking={phase === 'thinking'}
                isWinner={phase === 'reveal' && winnerIndex === 0}
                response={results[0]?.response}
                scores={results[0] ? getScores(results[0]) : undefined}
              />
              <VSBadge phase={phase} />
              <BattleAgentCard
                agent={agentB}
                side="right"
                phase={phase}
                isThinking={phase === 'thinking'}
                isWinner={phase === 'reveal' && winnerIndex === 1}
                response={results[1]?.response}
                scores={results[1] ? getScores(results[1]) : undefined}
              />
            </div>

            {/* Battle log */}
            <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-4">
              <h3 className="mb-2 text-sm font-semibold text-slate-400">Battle log</h3>
              <div className="max-h-32 overflow-y-auto rounded-lg bg-slate-950/80 p-3 font-mono text-xs text-slate-300">
                {logEntries.length === 0 ? (
                  <span className="text-slate-600">Waiting for battle…</span>
                ) : (
                  logEntries.map((entry, i) => (
                    <div key={i} className="flex gap-2 py-0.5">
                      <span className="shrink-0 text-amber-400">[{entry.agent}]</span>
                      <span>{entry.message}</span>
                    </div>
                  ))
                )}
              </div>
            </div>

            {phase === 'reveal' && (
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex justify-center"
              >
                <button
                  type="button"
                  onClick={() => { setPhase('setup'); setResults([]); setLogEntries([]); }}
                  className="rounded-lg border border-slate-700 bg-slate-800 px-4 py-2 text-sm text-slate-200 hover:bg-slate-700"
                >
                  New battle
                </button>
              </motion.div>
            )}
          </motion.section>
        )}
      </AnimatePresence>
    </div>
  );
}

function ParticleLayer({ phase }: { phase: BattlePhase }) {
  const count = 12;
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden rounded-2xl">
      {Array.from({ length: count }).map((_, i) => (
        <motion.div
          key={i}
          className="absolute h-1 w-1 rounded-full bg-amber-400/40"
          initial={{
            left: `${10 + Math.random() * 80}%`,
            top: `${10 + Math.random() * 80}%`,
            opacity: 0,
            scale: 0,
          }}
          animate={{
            opacity: [0, 0.6, 0],
            scale: [0, 1, 0],
            left: `${Math.random() * 100}%`,
            top: `${Math.random() * 100}%`,
          }}
          transition={{
            duration: 2 + Math.random() * 2,
            repeat: Infinity,
            delay: i * 0.3,
          }}
        />
      ))}
    </div>
  );
}

function VSBadge({ phase }: { phase: BattlePhase }) {
  return (
    <motion.div
      className="relative z-10 flex h-20 w-20 shrink-0 items-center justify-center rounded-full border-2 border-amber-500/80 bg-slate-900/90 text-2xl font-black text-amber-400 shadow-lg"
      initial={{ scale: 0, opacity: 0 }}
      animate={{
        scale: 1,
        opacity: 1,
        boxShadow: phase !== 'setup' ? ['0 0 20px rgba(245, 158, 11, 0.4)', '0 0 40px rgba(245, 158, 11, 0.3)', '0 0 20px rgba(245, 158, 11, 0.4)'] : '0 0 20px rgba(245, 158, 11, 0.3)',
      }}
      transition={{
        scale: { type: 'spring', stiffness: 200, damping: 20, delay: 0.4 },
        opacity: { delay: 0.3 },
        boxShadow: { duration: 1.5, repeat: phase === 'thinking' ? Infinity : 0 },
      }}
    >
      VS
    </motion.div>
  );
}

function BattleAgentCard({
  agent,
  side,
  phase,
  isThinking,
  isWinner,
  response,
  scores,
}: {
  agent: Agent;
  side: 'left' | 'right';
  phase: BattlePhase;
  isThinking: boolean;
  isWinner: boolean;
  response?: string;
  scores?: { creativity: number; clarity: number; usefulness: number };
}) {
  const isReveal = phase === 'reveal';
  const showBack = isReveal && response != null;

  return (
    <motion.div
      className="relative flex w-full max-w-md flex-col items-center"
      initial={phase === 'intro' ? { x: side === 'left' ? -200 : 200, opacity: 0 } : false}
      animate={
        phase === 'intro'
          ? { x: 0, opacity: 1 }
          : phase === 'thinking'
            ? {}
            : {}
      }
      transition={{
        x: { type: 'spring', stiffness: 120, damping: 18 },
        opacity: { duration: 0.4 },
      }}
    >
      {/* Card */}
      <motion.div
        className="relative w-full overflow-hidden rounded-2xl border-2 bg-slate-900/90 shadow-xl"
        animate={{
          borderColor: isWinner ? 'rgba(245, 158, 11, 0.9)' : 'rgba(51, 65, 85, 0.8)',
          boxShadow: isWinner ? '0 0 32px rgba(245, 158, 11, 0.4)' : '0 4px 24px rgba(0,0,0,0.3)',
        }}
        transition={{ duration: 0.4 }}
      >
        {isWinner && (
          <motion.div
            className="absolute -top-2 left-1/2 z-10 -translate-x-1/2 rounded-full bg-amber-500 px-3 py-1 text-xs font-bold text-slate-900"
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: 'spring', stiffness: 300, damping: 20 }}
          >
            🏆 Winner
          </motion.div>
        )}

        {/* Front: avatar + name + thinking or response */}
        <div className="p-5">
          <div className="flex items-center gap-3">
            <motion.div
              className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-slate-800 text-2xl"
              animate={
                isThinking
                  ? { scale: [1, 1.08, 1], opacity: [0.9, 1, 0.9] }
                  : {}
              }
              transition={isThinking ? { duration: 1.2, repeat: Infinity } : {}}
            >
              {agent.logoUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={agent.logoUrl} alt="" className="h-full w-full rounded-xl object-cover" />
              ) : (
                '🤖'
              )}
            </motion.div>
            {isThinking && (
              <motion.div
                className="h-8 w-8 shrink-0 rounded-full border-2 border-amber-500/60 border-t-amber-400"
                animate={{ rotate: 360 }}
                transition={{ duration: 1.2, repeat: Infinity, ease: 'linear' }}
              />
            )}
            <div className="min-w-0 flex-1">
              <p className="truncate font-semibold text-white">{agent.name}</p>
              <p className="text-xs text-slate-400">{agent.category}</p>
            </div>
          </div>

          <div className="mt-4 min-h-[80px]">
            {isThinking && (
              <motion.p
                className="text-sm text-slate-400"
                animate={{ opacity: [0.5, 1, 0.5] }}
                transition={{ duration: 1.5, repeat: Infinity }}
              >
                {side === 'left' ? 'Analyzing prompt...' : 'Generating response...'}
              </motion.p>
            )}
            {showBack && (
              <motion.div
                initial={{ opacity: 0, rotateY: -90 }}
                animate={{ opacity: 1, rotateY: 0 }}
                transition={{ duration: 0.5 }}
                className="text-sm text-slate-200"
              >
                <p className="whitespace-pre-wrap">{response}</p>
              </motion.div>
            )}
          </div>

          {/* Score bars */}
          {showBack && scores && (
            <motion.div className="mt-4 space-y-2 border-t border-slate-700 pt-3">
              {(['creativity', 'clarity', 'usefulness'] as const).map((key, i) => (
                <div key={key}>
                  <div className="mb-0.5 flex justify-between text-[10px] text-slate-500">
                    <span className="capitalize">{key}</span>
                    <span>{Math.round(scores[key] * 100)}%</span>
                  </div>
                  <div className="h-1.5 overflow-hidden rounded-full bg-slate-800">
                    <motion.div
                      className="h-full rounded-full bg-indigo-500"
                      initial={{ width: 0 }}
                      animate={{ width: `${scores[key] * 100}%` }}
                      transition={{ duration: 0.8, delay: 0.3 + i * 0.1 }}
                    />
                  </div>
                </div>
              ))}
            </motion.div>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
}
