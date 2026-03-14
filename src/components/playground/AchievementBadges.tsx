'use client';

import { motion } from 'framer-motion';

export type BadgeId = 'first_discovery' | 'explorer' | 'pipeline_master';

const BADGES: { id: BadgeId; label: string; description: string; icon: string; minSteps: number }[] = [
  { id: 'first_discovery', label: 'First Discovery', description: 'Clicked your first tool', icon: '🌟', minSteps: 1 },
  { id: 'explorer', label: 'Explorer', description: 'Discovered 3+ tools', icon: '🧭', minSteps: 3 },
  { id: 'pipeline_master', label: 'Pipeline Master', description: 'Completed the full pipeline', icon: '🏆', minSteps: -1 }, // -1 = all
];

interface AchievementBadgesProps {
  discoveredCount: number;
  totalSteps: number;
}

export function AchievementBadges({ discoveredCount, totalSteps }: AchievementBadgesProps) {
  const unlocked = (badge: typeof BADGES[0]): boolean => {
    if (totalSteps === 0) return false;
    if (badge.minSteps === -1) return discoveredCount >= totalSteps && totalSteps > 0;
    return discoveredCount >= badge.minSteps;
  };

  return (
    <div className="space-y-3">
      <h3 className="text-sm font-semibold uppercase tracking-wider text-slate-400">
        Achievements
      </h3>
      <div className="flex flex-wrap gap-3">
        {BADGES.map((badge, i) => {
          const isUnlocked = unlocked(badge);
          return (
            <motion.div
              key={badge.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.06 }}
              className={`flex items-center gap-3 rounded-xl border px-3 py-2.5 ${
                isUnlocked
                  ? 'border-amber-500/50 bg-amber-500/10'
                  : 'border-slate-700 bg-slate-800/40 opacity-70'
              }`}
            >
              <span className="text-2xl">{isUnlocked ? badge.icon : '🔒'}</span>
              <div>
                <p className={`font-medium ${isUnlocked ? 'text-amber-200' : 'text-slate-500'}`}>
                  {badge.label}
                </p>
                <p className="text-xs text-slate-400">{badge.description}</p>
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
