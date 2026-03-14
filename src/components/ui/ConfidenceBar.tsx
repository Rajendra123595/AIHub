'use client';

import { motion } from 'framer-motion';

export function ConfidenceBar({
  value,
  label = 'Confidence',
  showPercent = true,
}: {
  value: number;
  label?: string;
  showPercent?: boolean;
}) {
  const pct = Math.min(100, Math.max(0, Math.round(value * 100)));
  return (
    <div className="w-full">
      <div className="mb-1 flex items-center justify-between text-xs">
        <span className="text-[#9AA4B2]">{label}</span>
        {showPercent && <span className="font-medium text-[#F5F7FA]">{pct}%</span>}
      </div>
      <div className="h-2 overflow-hidden rounded-full bg-[#121826]">
        <motion.div
          className="h-full rounded-full bg-gradient-to-r from-[#4F8CFF] to-[#2EE6D6]"
          initial={{ width: 0 }}
          animate={{ width: `${pct}%` }}
          transition={{ duration: 0.8, ease: 'easeOut' }}
        />
      </div>
    </div>
  );
}
