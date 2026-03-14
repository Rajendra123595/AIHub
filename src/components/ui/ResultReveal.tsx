'use client';

import { memo } from 'react';
import { motion } from 'framer-motion';

const CARD_DELAY = 0.1;

export const ResultReveal = memo(function ResultReveal({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.35, ease: 'easeOut' }}
      className={className}
    >
      {children}
    </motion.div>
  );
});

export function ResultRevealList({
  children,
  staggerDelay = CARD_DELAY,
}: {
  children: React.ReactNode[];
  staggerDelay?: number;
}) {
  return (
    <>
      {children.map((child, i) => (
        <motion.div
          key={i}
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.35, delay: i * staggerDelay, ease: 'easeOut' }}
        >
          {child}
        </motion.div>
      ))}
    </>
  );
}
