'use client';

import { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { GoalSelector } from './GoalSelector';
import { PipelineSteps } from './PipelineSteps';
import { XPProgress, getStoredXP, addXP } from './XPProgress';
import { AchievementBadges } from './AchievementBadges';

const STORAGE_KEY_DISCOVERED = 'aihub_playground_discovered';
const XP_PER_STEP = 50;

type StepItem = {
  agentId: string;
  label?: string;
  order: number;
  name: string;
  category?: string;
  description?: string;
};

function getStoredDiscovered(): Record<string, string[]> {
  if (typeof window === 'undefined') return {};
  try {
    const raw = localStorage.getItem(STORAGE_KEY_DISCOVERED);
    if (!raw) return {};
    return JSON.parse(raw) as Record<string, string[]>;
  } catch {
    return {};
  }
}

function setStoredDiscovered(byGoal: Record<string, string[]>) {
  try {
    localStorage.setItem(STORAGE_KEY_DISCOVERED, JSON.stringify(byGoal));
  } catch {}
}

export function PlaygroundContent() {
  const [goal, setGoal] = useState<string | null>(null);
  const [steps, setSteps] = useState<StepItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [discoveredIds, setDiscoveredIds] = useState<Set<string>>(new Set());
  const [totalXP, setTotalXP] = useState(0);
  const [xpGainedThisRun, setXpGainedThisRun] = useState(0);

  const loadStoredState = useCallback((selectedGoal: string) => {
    const byGoal = getStoredDiscovered();
    const ids = byGoal[selectedGoal] ?? [];
    setDiscoveredIds(new Set(ids));
    setTotalXP(getStoredXP());
  }, []);

  const handleSelectGoal = useCallback(async (selectedGoal: string) => {
    setGoal(selectedGoal);
    setError(null);
    setSteps([]);
    setDiscoveredIds(new Set());
    setXpGainedThisRun(0);
    setLoading(true);
    loadStoredState(selectedGoal);
    setTotalXP(getStoredXP());
    try {
      const res = await fetch('/api/playground', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ goal: selectedGoal }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to load pipeline');
      const stepList = Array.isArray(data.steps) ? data.steps : [];
      setSteps(stepList);
      if (stepList.length === 0 && data.message) setError(data.message);
      const byGoal = getStoredDiscovered();
      const existing = byGoal[selectedGoal] ?? [];
      setDiscoveredIds(new Set(existing));
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Something went wrong');
    } finally {
      setLoading(false);
    }
  }, [loadStoredState]);

  const handleDiscover = useCallback(
    (agentId: string) => {
      if (!goal || discoveredIds.has(agentId)) return;
      const next = new Set(discoveredIds);
      next.add(agentId);
      setDiscoveredIds(next);
      const byGoal = getStoredDiscovered();
      byGoal[goal] = Array.from(next);
      setStoredDiscovered(byGoal);
      const newXP = addXP(XP_PER_STEP);
      setTotalXP(newXP);
      setXpGainedThisRun((prev) => prev + XP_PER_STEP);
    },
    [goal, discoveredIds]
  );

  return (
    <div className="mx-auto max-w-5xl space-y-8">
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center"
      >
        <h1 className="text-3xl font-bold text-white sm:text-4xl">
          Gamified AI Playground
        </h1>
        <p className="mt-2 text-slate-400">
          Pick a goal and follow the AI-suggested pipeline. Explore each tool to earn XP and badges.
        </p>
      </motion.div>

      <GoalSelector
        selectedGoal={goal}
        onSelect={handleSelectGoal}
        isLoading={loading}
      />

      <AnimatePresence mode="wait">
        {loading && (
          <motion.div
            key="loading"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="flex flex-col items-center justify-center gap-4 py-12"
          >
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 1.5, repeat: Infinity, ease: 'linear' }}
              className="h-12 w-12 rounded-full border-2 border-indigo-500 border-t-transparent"
            />
            <p className="text-slate-400">Building your pipeline with AI...</p>
          </motion.div>
        )}
        {error && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 text-amber-200"
          >
            {error}
          </motion.div>
        )}
        {!loading && goal && steps.length > 0 && (
          <motion.div
            key="pipeline"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="space-y-8"
          >
            <div>
              <h2 className="mb-4 text-lg font-semibold text-slate-300">
                Your pipeline for: {goal}
              </h2>
              <PipelineSteps
                steps={steps}
                discoveredIds={discoveredIds}
                onDiscover={handleDiscover}
              />
            </div>

            <div className="grid gap-6 sm:grid-cols-2">
              <XPProgress
                totalXP={totalXP}
                discoveredCount={discoveredIds.size}
                totalSteps={steps.length}
                xpGainedThisSession={xpGainedThisRun}
              />
              <AchievementBadges
                discoveredCount={discoveredIds.size}
                totalSteps={steps.length}
              />
            </div>
          </motion.div>
        )}
        {!loading && goal && steps.length === 0 && !error && (
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center text-slate-400"
          >
            No pipeline could be generated for this goal. Try another or add more agents to the marketplace.
          </motion.p>
        )}
      </AnimatePresence>

      {!goal && !loading && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="rounded-xl border border-slate-700 bg-slate-800/30 p-6 text-center text-slate-400"
        >
          Select a goal above to get a personalized AI tool pipeline. Click each tool to explore and earn XP.
        </motion.div>
      )}
    </div>
  );
}
