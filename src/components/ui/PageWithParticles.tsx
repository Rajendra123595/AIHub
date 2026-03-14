'use client';

import { ReactNode } from 'react';
import { MinimalParticles } from './MinimalParticles';

export function PageWithParticles({ children }: { children: ReactNode }) {
  return (
    <div className="relative min-h-full">
      <MinimalParticles />
      <div className="relative z-[1]">{children}</div>
    </div>
  );
}
