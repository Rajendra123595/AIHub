'use client';

import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';

export type StepItem = {
  agentId: string;
  label?: string;
  order: number;
  name: string;
  category?: string;
  description?: string;
};

interface PipelineStepsProps {
  steps: StepItem[];
  discoveredIds: Set<string>;
  onDiscover: (agentId: string) => void;
}

const container = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.08 },
  },
};

const item = {
  hidden: { opacity: 0, x: -20 },
  show: { opacity: 1, x: 0 },
};

export function PipelineSteps({ steps, discoveredIds, onDiscover }: PipelineStepsProps) {
  if (!steps.length) return null;

  return (
    <motion.div
      className="relative"
      variants={container}
      initial="hidden"
      animate="show"
    >
      <div className="flex flex-wrap items-center justify-center gap-4 sm:gap-6">
        <AnimatePresence mode="popLayout">
          {steps.map((step, index) => {
            const discovered = discoveredIds.has(step.agentId);
            return (
              <motion.div
                key={step.agentId}
                variants={item}
                className="flex flex-shrink-0 items-center"
              >
                <Link
                  href={`/discover/${step.agentId}`}
                  onClick={() => onDiscover(step.agentId)}
                  className="block"
                >
                  <motion.div
                    whileHover={{ scale: 1.03, y: -2 }}
                    whileTap={{ scale: 0.98 }}
                    className={`relative flex flex-col items-center rounded-2xl border-2 p-4 shadow-lg transition-colors sm:p-5 ${
                      discovered
                        ? 'border-emerald-500/60 bg-emerald-500/10'
                        : 'border-slate-600 bg-slate-800/80 hover:border-indigo-500/60'
                    }`}
                  >
                    <span className="absolute -top-2 -right-2 flex h-6 w-6 items-center justify-center rounded-full bg-indigo-600 text-xs font-bold text-white">
                      {step.order}
                    </span>
                    <div className="mb-2 flex h-12 w-12 items-center justify-center rounded-xl bg-slate-700/80 text-2xl">
                      {discovered ? '✓' : '🔧'}
                    </div>
                    <span className="max-w-[140px] truncate text-center font-semibold text-white">
                      {step.name}
                    </span>
                    {step.label && (
                      <span className="mt-0.5 text-center text-xs text-slate-400">
                        {step.label}
                      </span>
                    )}
                    {discovered && (
                      <motion.span
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        className="mt-2 text-xs font-medium text-emerald-400"
                      >
                        Discovered +50 XP
                      </motion.span>
                    )}
                  </motion.div>
                </Link>
                {index < steps.length - 1 && (
                  <motion.div
                    initial={{ opacity: 0, scaleX: 0 }}
                    animate={{ opacity: 1, scaleX: 1 }}
                    transition={{ delay: 0.2 + index * 0.08 }}
                    className="h-0.5 w-4 flex-shrink-0 rounded bg-gradient-to-r from-indigo-500 to-slate-600 sm:w-10"
                  />
                )}
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}
