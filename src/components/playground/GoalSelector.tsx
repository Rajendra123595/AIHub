'use client';

import { motion } from 'framer-motion';

const PRESET_GOALS = [
  { id: 'youtube', label: 'Create YouTube video', icon: '🎬' },
  { id: 'startup', label: 'Build startup', icon: '🚀' },
  { id: 'blog', label: 'Write blog', icon: '✍️' },
  { id: 'design', label: 'Design a brand', icon: '🎨' },
  { id: 'research', label: 'Research a topic', icon: '🔬' },
  { id: 'productivity', label: 'Boost productivity', icon: '⚡' },
];

interface GoalSelectorProps {
  selectedGoal: string | null;
  onSelect: (goal: string) => void;
  isLoading?: boolean;
}

export function GoalSelector({ selectedGoal, onSelect, isLoading }: GoalSelectorProps) {
  return (
    <div className="space-y-4">
      <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-400">
        Choose your goal
      </h2>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {PRESET_GOALS.map((g, i) => {
          const isSelected = selectedGoal === g.label;
          return (
            <motion.button
              key={g.id}
              type="button"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              onClick={() => onSelect(g.label)}
              disabled={isLoading}
              className={`flex items-center gap-3 rounded-xl border px-4 py-3.5 text-left transition-all ${
                isSelected
                  ? 'border-indigo-500 bg-indigo-500/20 text-white'
                  : 'border-slate-700 bg-slate-800/50 text-slate-300 hover:border-slate-600 hover:bg-slate-800'
              }`}
            >
              <span className="text-2xl">{g.icon}</span>
              <span className="font-medium">{g.label}</span>
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}
