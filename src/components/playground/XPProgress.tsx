'use client';

import { motion } from 'framer-motion';

const XP_PER_STEP = 50;
const STORAGE_KEY_XP = 'aihub_playground_xp';

export function getStoredXP(): number {
  if (typeof window === 'undefined') return 0;
  try {
    const v = localStorage.getItem(STORAGE_KEY_XP);
    return v ? Math.max(0, parseInt(v, 10)) : 0;
  } catch {
    return 0;
  }
}

export function addXP(amount: number): number {
  const next = getStoredXP() + amount;
  try {
    localStorage.setItem(STORAGE_KEY_XP, String(next));
  } catch {}
  return next;
}

interface XPProgressProps {
  totalXP: number;
  discoveredCount: number;
  totalSteps: number;
  xpGainedThisSession?: number;
}

export function XPProgress({
  totalXP,
  discoveredCount,
  totalSteps,
  xpGainedThisSession = 0,
}: XPProgressProps) {
  const progress = totalSteps > 0 ? (discoveredCount / totalSteps) * 100 : 0;

  return (
    <div className="space-y-3 rounded-xl border border-slate-700 bg-slate-800/50 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <motion.span
            key={totalXP}
            initial={{ scale: 1.2 }}
            animate={{ scale: 1 }}
            className="text-2xl"
          >
            ⭐
          </motion.span>
          <span className="font-bold text-white">{totalXP} XP</span>
          {xpGainedThisSession > 0 && (
            <motion.span
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              className="text-sm font-medium text-emerald-400"
            >
              +{xpGainedThisSession} this run
            </motion.span>
          )}
        </div>
      </div>
      {totalSteps > 0 && (
        <>
          <div className="flex items-center justify-between text-sm text-slate-400">
            <span>Pipeline progress</span>
            <span>
              {discoveredCount} / {totalSteps} steps
            </span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-slate-700">
            <motion.div
              className="h-full rounded-full bg-indigo-500"
              initial={{ width: 0 }}
              animate={{ width: `${progress}%` }}
              transition={{ type: 'spring', stiffness: 80, damping: 20 }}
            />
          </div>
        </>
      )}
    </div>
  );
}
