'use client';

import { motion } from 'framer-motion';

const defaultSteps = [
  'Understanding problem',
  'Searching AI tools',
  'Generating solution',
  'Optimizing result',
];

export function AIThinkingSteps({
  steps = defaultSteps,
  activeIndex = 0,
}: {
  steps?: string[];
  activeIndex?: number;
}) {
  return (
    <ul className="space-y-2">
      {steps.map((label, i) => {
        const isActive = i === activeIndex;
        const isPast = i < activeIndex;
        return (
          <motion.li
            key={label}
            initial={{ opacity: 0, y: 12 }}
            animate={{
              opacity: 1,
              y: 0,
              scale: isActive ? 1.02 : 1,
            }}
            transition={{
              opacity: { duration: 0.3, delay: i * 0.08 },
              y: { duration: 0.3, delay: i * 0.08 },
              scale: { duration: 0.25 },
            }}
            className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors ${
              isActive
                ? 'bg-[rgba(79,140,255,0.12)] text-[#F5F7FA] shadow-[0_0_16px_rgba(79,140,255,0.2)]'
                : isPast
                  ? 'text-[#9AA4B2]'
                  : 'text-[#9AA4B2] opacity-70'
            }`}
          >
            {isActive && (
              <motion.span
                className="h-2 w-2 shrink-0 rounded-full bg-[#4F8CFF]"
                animate={{ opacity: [0.6, 1, 0.6], scale: [1, 1.2, 1] }}
                transition={{ duration: 1.2, repeat: Infinity }}
              />
            )}
            {isPast && <span className="h-2 w-2 shrink-0 rounded-full bg-[#2EE6D6]" />}
            {!isActive && !isPast && <span className="h-2 w-2 shrink-0 rounded-full bg-[#9AA4B2]/40" />}
            <span>{label}</span>
          </motion.li>
        );
      })}
    </ul>
  );
}
