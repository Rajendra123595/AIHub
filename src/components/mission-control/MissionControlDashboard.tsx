'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import * as d3 from 'd3';
import { AIThinkingSteps } from '@/components/ui/AIThinkingSteps';

type MissionStep = { step: string; agent: string; tool: string; purpose: string; reason?: string };
type MissionWorkflow = { steps: MissionStep[]; estimated_cost: string; time_saved: string; risks?: string[] };

function pipelineLayout(
  n: number,
  nodeWidth: number,
  nodeHeight: number,
  gap: number
): { nodes: { x: number; y: number }[]; edges: { x1: number; y1: number; x2: number; y2: number }[] } {
  const scaleX = d3.scaleLinear().domain([0, Math.max(0, n - 1)]).range([0, Math.max(0, n - 1) * (nodeWidth + gap)]);
  const nodes = d3.range(n).map((i) => ({
    x: scaleX(i) + nodeWidth / 2,
    y: nodeHeight / 2 + 20,
  }));
  const edges = d3.range(n - 1).map((i) => ({
    x1: nodes[i].x + nodeWidth / 2,
    y1: nodes[i].y,
    x2: nodes[i + 1].x - nodeWidth / 2,
    y2: nodes[i + 1].y,
  }));
  return { nodes, edges };
}

const NODE_WIDTH = 140;
const NODE_HEIGHT = 72;
const GAP = 32;
const STEP_DURATION_MS = 1800;
const TIMELINE_SEC_PER_STEP = 2.5;

function ThinkingStepsWhileLoading() {
  const [step, setStep] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setStep((s) => Math.min(3, s + 1)), 900);
    return () => clearInterval(t);
  }, []);
  return (
    <AIThinkingSteps
      steps={['Understanding problem', 'Searching AI tools', 'Generating solution', 'Optimizing result']}
      activeIndex={step}
    />
  );
}

function buildExplanation(workflow: MissionWorkflow, problem: string): string {
  const stepsText = workflow.steps
    .map((s, i) => `${i + 1}. ${s.step} using ${s.tool} (${s.purpose})`)
    .join('. ');
  let out = `Workflow for: ${problem}. ${workflow.steps.length} steps. ${stepsText}. Estimated cost: ${workflow.estimated_cost}. Time saved: ${workflow.time_saved}.`;
  if (workflow.risks?.length) {
    out += ` Risks to consider: ${workflow.risks.join('. ')}`;
  }
  return out;
}

type LogEntry = { agent: string; message: string };

export function MissionControlDashboard() {
  const [problem, setProblem] = useState('');
  const [workflow, setWorkflow] = useState<MissionWorkflow | null>(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [activeIndex, setActiveIndex] = useState<number>(-1);
  const [isSimulating, setIsSimulating] = useState(false);
  const [logEntries, setLogEntries] = useState<LogEntry[]>([]);
  const [timelineSeconds, setTimelineSeconds] = useState(0);
  const [selectedNodeIndex, setSelectedNodeIndex] = useState<number | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const simulationRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const timelineRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const generateWorkflow = useCallback(async () => {
    const trimmed = problem.trim();
    if (!trimmed) return;
    setLoading(true);
    setMessage(null);
    setWorkflow(null);
    setLogEntries([]);
    setTimelineSeconds(0);
    setActiveIndex(-1);
    setSelectedNodeIndex(null);
    setIsSimulating(false);
    if (timelineRef.current) clearInterval(timelineRef.current);
    try {
      const res = await fetch('/api/mission-control', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ problem: trimmed }),
      });
      const data = await res.json();
      const w = data.workflow as MissionWorkflow | undefined;
      if (w?.steps?.length) {
        setWorkflow(w);
        if (data.message) setMessage(data.message);
        setLogEntries([]);
        setActiveIndex(-1);
        setTimelineSeconds(0);
        setIsSimulating(true);
      } else {
        setMessage('Could not generate workflow. Try again.');
      }
    } catch {
      setMessage('Request failed. Try again.');
    } finally {
      setLoading(false);
    }
  }, [problem]);

  useEffect(() => {
    if (!workflow?.steps.length || !isSimulating) return;

    const steps = workflow.steps;
    let stepIndex = 0;
    let elapsed = 0;

    if (timelineRef.current) clearInterval(timelineRef.current);
    timelineRef.current = setInterval(() => {
      setTimelineSeconds((s) => s + 0.5);
    }, 500);

    const run = () => {
      if (stepIndex >= steps.length) {
        setActiveIndex(-1);
        setIsSimulating(false);
        setLogEntries((prev) => [...prev, { agent: 'System', message: 'Workflow complete.' }]);
        if (timelineRef.current) clearInterval(timelineRef.current);
        return;
      }
      setActiveIndex(stepIndex);
      const s = steps[stepIndex];
      const action = stepIndex === 0 ? 'Understanding problem' : s.step;
      setLogEntries((prev) => [...prev, { agent: s.agent, message: action }]);
      stepIndex += 1;
      elapsed += TIMELINE_SEC_PER_STEP;
      simulationRef.current = setTimeout(run, STEP_DURATION_MS);
    };

    setLogEntries([{ agent: 'Planner', message: 'Analyzing problem' }]);
    simulationRef.current = setTimeout(run, STEP_DURATION_MS);

    return () => {
      if (simulationRef.current) clearTimeout(simulationRef.current);
      if (timelineRef.current) clearInterval(timelineRef.current);
    };
  }, [workflow, isSimulating]);

  const speakWorkflow = useCallback(() => {
    if (!workflow || typeof window === 'undefined' || !window.speechSynthesis) return;
    const explanation = buildExplanation(workflow, problem.trim() || 'your goal');
    const u = new SpeechSynthesisUtterance(explanation);
    u.rate = 0.9;
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(u);
  }, [workflow, problem]);

  const maxTimelineSec = workflow?.steps?.length ? workflow.steps.length * TIMELINE_SEC_PER_STEP + 2 : 0;
  const timelineProgress = maxTimelineSec > 0 ? Math.min(1, timelineSeconds / maxTimelineSec) : 0;

  return (
    <div className="flex h-full flex-col gap-4" ref={containerRef}>
      {/* Top: Problem input */}
      <section className="rounded-xl border border-[rgba(255,255,255,0.06)] bg-[#121826] p-4 shadow-[0_0_20px_rgba(79,140,255,0.08)]">
        <label htmlFor="mission-problem" className="mb-2 block text-sm font-medium text-slate-300">
          Real-world problem
        </label>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <input
            id="mission-problem"
            type="text"
            placeholder='e.g. "Rescue teams need to quickly analyze data, locate affected areas, and coordinate relief during floods or earthquakes."'
            value={problem}
            onChange={(e) => setProblem(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && generateWorkflow()}
            className="flex-1 rounded-lg border border-slate-700 bg-slate-800/80 px-4 py-3 text-slate-100 placeholder-slate-500 outline-none transition focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
          />
          <button
            type="button"
            onClick={generateWorkflow}
            disabled={loading}
            className="shrink-0 rounded-lg bg-indigo-600 px-5 py-3 font-medium text-white transition hover:bg-indigo-500 disabled:opacity-50"
          >
            {loading ? 'Generating…' : 'Generate AI Workflow'}
          </button>
        </div>
        {message && <p className="mt-2 text-xs text-amber-400/90">{message}</p>}
        <p className="mt-3 text-xs text-slate-500">
          Try:{' '}
          <button
            type="button"
            onClick={() => setProblem('During natural disasters like floods or earthquakes, rescue teams struggle to quickly analyze data, locate affected areas, and coordinate relief efforts.')}
            className="text-indigo-400 hover:underline"
          >
            Disaster response coordination
          </button>
        </p>
      </section>

      {/* Center + Right */}
      <div className="flex min-h-0 flex-1 flex-col gap-4 lg:flex-row">
        {/* Center: D3 workflow graph */}
        <div className="flex min-h-[300px] flex-1 flex-col rounded-xl border border-slate-800 bg-slate-900/40 p-4">
          <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-slate-400">
            Agent collaboration map
          </h2>
          {workflow?.steps?.length ? (
            <div className="flex flex-1 items-center justify-center overflow-x-auto overflow-y-auto py-4">
              <WorkflowPipeline
                steps={workflow.steps}
                activeIndex={activeIndex}
                nodeWidth={NODE_WIDTH}
                nodeHeight={NODE_HEIGHT}
                gap={GAP}
                onNodeClick={setSelectedNodeIndex}
                selectedIndex={selectedNodeIndex}
              />
            </div>
          ) : loading ? (
            <div className="flex flex-1 flex-col items-center justify-center gap-4 py-8">
              <ThinkingStepsWhileLoading />
            </div>
          ) : (
            <div className="flex flex-1 flex-col items-center justify-center text-[#9AA4B2]">
              <p className="text-sm">Enter a problem and click Generate AI Workflow.</p>
              <p className="mt-1 text-xs">You’ll see a pipeline of AI agents and tools.</p>
            </div>
          )}
        </div>

        {/* Right: Mission log + Explainable AI panel */}
        <div className="flex w-full flex-col gap-4 lg:w-96 shrink-0">
          <div className="rounded-xl border border-slate-800 bg-slate-900/40 p-4">
            <h3 className="mb-2 text-sm font-semibold text-slate-400">Mission log</h3>
            <div className="max-h-40 overflow-y-auto rounded-lg bg-slate-950/80 p-3 font-mono text-xs text-slate-300">
              {logEntries.length === 0 ? (
                <span className="text-slate-600">Waiting for workflow…</span>
              ) : (
                logEntries.map((entry, i) => (
                  <div key={i} className="flex gap-2 py-0.5">
                    <span className="shrink-0 text-indigo-400">[{entry.agent}]</span>
                    <span>{entry.message}</span>
                  </div>
                ))
              )}
            </div>
          </div>

          <ExplainablePanel
            workflow={workflow}
            selectedIndex={selectedNodeIndex}
            onClose={() => setSelectedNodeIndex(null)}
          />
        </div>
      </div>

      {/* Bottom: Cost + Timeline + Risks + Summary + Voice */}
      <div className="grid gap-4 rounded-xl border border-slate-800 bg-slate-900/40 p-4 sm:grid-cols-2 lg:grid-cols-4">
        <ResultSummaryCard workflow={workflow} />
        <TimelineCard
          workflow={workflow}
          timelineSeconds={timelineSeconds}
          progress={timelineProgress}
          activeIndex={activeIndex}
          isSimulating={isSimulating}
        />
        <RiskCard workflow={workflow} />
        <div className="flex items-center justify-end sm:col-span-2 lg:col-span-1">
          {workflow && (
            <button
              type="button"
              onClick={speakWorkflow}
              className="flex items-center gap-2 rounded-lg border border-slate-700 bg-slate-800/80 px-4 py-2.5 text-sm text-slate-200 transition hover:bg-slate-700 hover:text-white"
              title="Read workflow aloud"
              aria-label="Read workflow aloud"
            >
              <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.536 8.464a5 5 0 010 7.072m2.828-9.9a9 9 0 010 12.728M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z" />
              </svg>
              Voice explanation
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

function WorkflowPipeline({
  steps,
  activeIndex,
  nodeWidth,
  nodeHeight,
  gap,
  onNodeClick,
  selectedIndex,
}: {
  steps: MissionStep[];
  activeIndex: number;
  nodeWidth: number;
  nodeHeight: number;
  gap: number;
  onNodeClick: (index: number | null) => void;
  selectedIndex: number | null;
}) {
  const { nodes, edges } = pipelineLayout(steps.length, nodeWidth, nodeHeight, gap);
  const width = Math.max(steps.length * nodeWidth + (steps.length - 1) * gap, 400);
  const height = nodeHeight + 80;

  return (
    <svg width={width} height={height} className="overflow-visible" aria-label="Workflow pipeline">
      <defs>
        <linearGradient id="edge-grad" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#6366f1" stopOpacity="0.6" />
          <stop offset="100%" stopColor="#8b5cf6" stopOpacity="0.6" />
        </linearGradient>
      </defs>
      {edges.map((e, i) => (
        <Edge
          key={`e-${i}`}
          x1={e.x1}
          y1={e.y1}
          x2={e.x2}
          y2={e.y2}
          active={activeIndex === i || activeIndex === i + 1}
          completed={activeIndex > i}
        />
      ))}
      {steps.map((step, i) => (
        <NodeGroup
          key={i}
          step={step}
          index={i}
          x={nodes[i].x}
          y={nodes[i].y}
          width={nodeWidth}
          height={nodeHeight}
          isActive={activeIndex === i}
          isPast={activeIndex > i}
          isSelected={selectedIndex === i}
          onClick={() => onNodeClick(selectedIndex === i ? null : i)}
        />
      ))}
    </svg>
  );
}

function Edge({
  x1, y1, x2, y2, active, completed,
}: { x1: number; y1: number; x2: number; y2: number; active: boolean; completed: boolean }) {
  const path = `M ${x1} ${y1} L ${x2} ${y2}`;
  return (
    <g>
      <path d={path} fill="none" stroke="rgba(71, 85, 105, 0.6)" strokeWidth="2" strokeDasharray="6 6" />
      <motion.path
        d={path}
        fill="none"
        stroke="url(#edge-grad)"
        strokeWidth="2"
        strokeDasharray="8 8"
        initial={{ pathLength: 0, opacity: 0 }}
        animate={{
          pathLength: 1,
          opacity: active ? 1 : completed ? 0.7 : 0.4,
        }}
        transition={{ duration: 0.5 }}
        style={active ? { filter: 'drop-shadow(0 0 4px rgba(99, 102, 241, 0.6))' } : undefined}
      />
      {active && (
        <motion.path
          d={path}
          fill="none"
          stroke="rgba(129, 140, 248, 0.9)"
          strokeWidth="3"
          strokeDasharray="8 8"
          strokeLinecap="round"
          animate={{ strokeDashoffset: [-16, 0] }}
          transition={{ duration: 1, repeat: Infinity, repeatType: 'loop' }}
        />
      )}
    </g>
  );
}

function NodeGroup({
  step,
  index,
  x,
  y,
  width,
  height,
  isActive,
  isPast,
  isSelected,
  onClick,
}: {
  step: MissionStep;
  index: number;
  x: number;
  y: number;
  width: number;
  height: number;
  isActive: boolean;
  isPast: boolean;
  isSelected: boolean;
  onClick: () => void;
}) {
  const left = x - width / 2;
  const top = y - height / 2;

  return (
    <g transform={`translate(${left}, ${top})`}>
      <foreignObject width={width} height={height} x={0} y={0}>
        <motion.button
          type="button"
          className="flex h-full w-full flex-col items-center justify-center rounded-xl border-2 px-3 py-2 text-center cursor-pointer outline-none"
          initial={{ opacity: 0, scale: 0.85 }}
          animate={{
            opacity: 1,
            scale: isActive ? [1, 1.03, 1] : 1,
            borderColor: isSelected ? '#a78bfa' : isActive ? '#6366f1' : isPast ? '#475569' : '#334155',
            boxShadow: isActive ? '0 0 20px rgba(99, 102, 241, 0.5)' : isSelected ? '0 0 16px rgba(167, 139, 250, 0.4)' : 'none',
            backgroundColor: isActive ? 'rgba(99, 102, 241, 0.15)' : isSelected ? 'rgba(139, 92, 246, 0.12)' : 'rgba(30, 41, 59, 0.8)',
          }}
          transition={{
            opacity: { duration: 0.3, delay: index * 0.08 },
            scale: isActive ? { duration: 1.2, repeat: Infinity, repeatDelay: 0.3 } : { duration: 0.3, delay: index * 0.08 },
            borderColor: { duration: 0.25 },
            boxShadow: { duration: 0.25 },
            backgroundColor: { duration: 0.25 },
          }}
          whileHover={{ scale: 1.05, boxShadow: '0 0 24px rgba(99, 102, 241, 0.4)' }}
          style={{ borderWidth: 2, borderStyle: 'solid' }}
          onClick={onClick}
        >
          <span className="truncate text-xs font-semibold text-white" title={step.tool}>{step.tool}</span>
          <span className="mt-0.5 line-clamp-2 text-[10px] text-slate-400" title={step.purpose}>{step.step}</span>
        </motion.button>
      </foreignObject>
    </g>
  );
}

function ExplainablePanel({
  workflow,
  selectedIndex,
  onClose,
}: {
  workflow: MissionWorkflow | null;
  selectedIndex: number | null;
  onClose: () => void;
}) {
  if (!workflow?.steps.length || selectedIndex == null) {
    return (
      <div className="rounded-xl border border-slate-800 bg-slate-900/40 p-4">
        <h3 className="mb-2 text-sm font-semibold text-slate-400">Explainable AI</h3>
        <p className="text-sm text-slate-500">Click a node in the workflow to see why it was selected.</p>
      </div>
    );
  }

  const step = workflow.steps[selectedIndex];
  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-xl border border-slate-800 bg-slate-900/40 p-4"
    >
      <div className="mb-3 flex items-center justify-between">
        <h3 className="text-sm font-semibold text-slate-400">Explainable AI</h3>
        <button
          type="button"
          onClick={onClose}
          className="rounded p-1 text-slate-500 hover:bg-slate-800 hover:text-white"
          aria-label="Close"
        >
          <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>
      <dl className="space-y-3 text-sm">
        <div>
          <dt className="text-[10px] uppercase text-slate-500">Agent</dt>
          <dd className="font-medium text-white">{step.agent}</dd>
        </div>
        <div>
          <dt className="text-[10px] uppercase text-slate-500">Purpose</dt>
          <dd className="text-slate-300">{step.purpose}</dd>
        </div>
        <div>
          <dt className="text-[10px] uppercase text-slate-500">Why selected</dt>
          <dd className="text-slate-300">{step.reason || step.purpose}</dd>
        </div>
        <div>
          <dt className="text-[10px] uppercase text-slate-500">Tool used</dt>
          <dd className="text-indigo-400">{step.tool}</dd>
        </div>
      </dl>
    </motion.div>
  );
}

function ResultSummaryCard({ workflow }: { workflow: MissionWorkflow | null }) {
  return (
    <div className="rounded-lg border border-slate-700/80 bg-slate-800/50 p-4">
      <h3 className="mb-3 text-xs font-semibold uppercase tracking-wide text-slate-500">Result summary</h3>
      {!workflow ? (
        <p className="text-sm text-slate-500">Generate a workflow to see cost and time saved.</p>
      ) : (
        <div className="grid grid-cols-3 gap-3">
          <div>
            <p className="text-[10px] uppercase text-slate-500">Est. cost</p>
            <p className="text-lg font-semibold text-emerald-400">{workflow.estimated_cost}</p>
          </div>
          <div>
            <p className="text-[10px] uppercase text-slate-500">Time saved</p>
            <p className="text-lg font-semibold text-amber-400">{workflow.time_saved}</p>
          </div>
          <div>
            <p className="text-[10px] uppercase text-slate-500">Steps</p>
            <p className="text-lg font-semibold text-indigo-400">{workflow.steps.length}</p>
          </div>
        </div>
      )}
    </div>
  );
}

function TimelineCard({
  workflow,
  timelineSeconds,
  progress,
  activeIndex,
  isSimulating,
}: {
  workflow: MissionWorkflow | null;
  timelineSeconds: number;
  progress: number;
  activeIndex: number;
  isSimulating: boolean;
}) {
  const formatTime = (s: number) => {
    const m = Math.floor(s / 60);
    const sec = Math.floor(s % 60);
    return `${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}`;
  };

  return (
    <div className="rounded-lg border border-slate-700/80 bg-slate-800/50 p-4">
      <h3 className="mb-3 text-xs font-semibold uppercase tracking-wide text-slate-500">Timeline</h3>
      {!workflow?.steps.length ? (
        <p className="text-sm text-slate-500">No workflow running.</p>
      ) : (
        <>
          <div className="mb-2 flex items-center justify-between text-xs">
            <span className="font-mono text-slate-400">{formatTime(timelineSeconds)}</span>
            {isSimulating && (
              <span className="text-indigo-400">
                {workflow.steps[activeIndex]?.agent ?? '—'}
              </span>
            )}
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-slate-700">
            <motion.div
              className="h-full rounded-full bg-indigo-500"
              initial={{ width: 0 }}
              animate={{ width: `${progress * 100}%` }}
              transition={{ duration: 0.3 }}
            />
          </div>
          <ul className="mt-2 space-y-1 text-[10px] text-slate-400">
            {workflow.steps.map((s, i) => (
              <li key={i} className="flex gap-2">
                <span className="font-mono">{formatTime(i * TIMELINE_SEC_PER_STEP)}</span>
                <span className={activeIndex === i ? 'text-indigo-400' : activeIndex > i ? 'text-slate-500' : ''}>
                  {s.step}
                </span>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}

function RiskCard({ workflow }: { workflow: MissionWorkflow | null }) {
  if (!workflow?.risks?.length) {
    return (
      <div className="rounded-lg border border-slate-700/80 bg-slate-800/50 p-4">
        <h3 className="mb-3 text-xs font-semibold uppercase tracking-wide text-slate-500">Risks</h3>
        <p className="text-sm text-slate-500">No risks identified.</p>
      </div>
    );
  }

  return (
    <div className="rounded-lg border border-slate-700/80 bg-slate-800/50 p-4">
      <h3 className="mb-3 text-xs font-semibold uppercase tracking-wide text-slate-500">Risk detection</h3>
      <ul className="space-y-3">
        {workflow.risks.map((r, i) => {
          const suggestionIdx = r.indexOf('Suggestion:');
          const riskText = suggestionIdx >= 0 ? r.slice(0, suggestionIdx).trim() : r;
          const suggestionText = suggestionIdx >= 0 ? r.slice(suggestionIdx + 'Suggestion:'.length).trim() : null;
          return (
            <li key={i} className="rounded-lg border border-amber-500/20 bg-amber-500/5 p-3">
              <p className="flex items-start gap-2 text-sm text-amber-200/90">
                <span className="shrink-0" aria-hidden>⚠</span>
                {riskText}
              </p>
              {suggestionText && (
                <p className="mt-2 border-t border-amber-500/10 pt-2 text-xs text-slate-400">
                  <span className="font-medium text-slate-300">Suggestion:</span> {suggestionText}
                </p>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
