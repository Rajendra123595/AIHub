'use client';

import { motion } from 'framer-motion';

const dotVariants = {
  initial: { opacity: 0.3, scale: 0.8 },
  animate: (i: number) => ({
    opacity: [0.3, 1, 0.3],
    scale: [0.8, 1.2, 0.8],
    transition: { duration: 1.2, repeat: Infinity, delay: i * 0.2 },
  }),
};

export function AILoadingDots({ text = 'AI analyzing your request...' }: { text?: string }) {
  return (
    <div className="flex flex-col items-center gap-3">
      <p className="text-sm text-[#9AA4B2]">{text}</p>
      <div className="flex items-center gap-1.5">
        {[0, 1, 2].map((i) => (
          <motion.span
            key={i}
            custom={i}
            variants={dotVariants}
            initial="initial"
            animate="animate"
            className="h-2 w-2 rounded-full bg-[#4F8CFF]"
          />
        ))}
      </div>
    </div>
  );
}
