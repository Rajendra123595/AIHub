'use client';

import { memo, useMemo } from 'react';
import { motion } from 'framer-motion';

const PARTICLE_COUNT = 24;
const MAX_DURATION = 14;
const MIN_DURATION = 8;

const ParticlesInner = memo(function ParticlesInner() {
  const particles = useMemo(
    () =>
      Array.from({ length: PARTICLE_COUNT }, (_, i) => ({
        id: i,
        left: `${(i * 7 + 3) % 100}%`,
        top: `${(i * 11 + 5) % 100}%`,
        size: 1 + (i % 3) * 0.5,
        duration: MIN_DURATION + (i % (MAX_DURATION - MIN_DURATION + 1)),
        delay: i * 0.4,
      })),
    []
  );

  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden">
      {particles.map((p) => (
        <motion.div
          key={p.id}
          className="absolute rounded-full bg-[#4F8CFF]"
          style={{
            left: p.left,
            top: p.top,
            width: p.size,
            height: p.size,
            opacity: 0.12,
          }}
          animate={{
            x: [0, (p.id % 2 === 0 ? 1 : -1) * 30],
            y: [0, (p.id % 3) * 20 - 20],
            opacity: [0.08, 0.18, 0.08],
          }}
          transition={{
            duration: p.duration,
            repeat: Infinity,
            repeatType: 'reverse',
            delay: p.delay,
          }}
        />
      ))}
    </div>
  );
});

export function MinimalParticles() {
  return <ParticlesInner />;
}
