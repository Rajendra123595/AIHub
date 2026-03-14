'use client';

import { useState, useCallback } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { motion, AnimatePresence } from 'framer-motion';
import { FavoriteButton } from '@/components/favorites/FavoriteButton';
import type { Agent } from '@/types/agent';

const CATEGORY_STYLES: Record<string, string> = {
  coding: 'bg-[#4F8CFF]/20 text-[#4F8CFF]',
  writing: 'bg-amber-500/20 text-amber-400',
  image: 'bg-[#7C5CFF]/20 text-[#7C5CFF]',
  productivity: 'bg-[#2EE6D6]/20 text-[#2EE6D6]',
};

function getCategoryStyle(category: string): string {
  const key = (category || '').toLowerCase();
  return CATEGORY_STYLES[key] ?? 'bg-[#9AA4B2]/20 text-[#9AA4B2]';
}

interface AgentCardProps {
  agent: Agent;
}

export function AgentCard({ agent }: AgentCardProps) {
  const [hover, setHover] = useState(false);
  const rating = typeof agent.rating === 'number' ? agent.rating.toFixed(1) : '—';
  const categoryLabel = (agent.category || 'Other').replace(/^\w/, (c) => c.toUpperCase());
  const tags = agent.tags?.slice(0, 4) ?? [];
  const bestUseCase = categoryLabel;

  const speak = useCallback(() => {
    if (typeof window === 'undefined' || !window.speechSynthesis) return;
    const text = `${agent.name}. ${agent.description || 'No description.'} Best for ${bestUseCase}.`;
    const u = new SpeechSynthesisUtterance(text);
    u.rate = 0.9;
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(u);
  }, [agent.name, agent.description, bestUseCase]);

  return (
    <article
      className="group relative flex flex-col rounded-2xl border border-[rgba(255,255,255,0.06)] bg-[#121826] p-5 transition-all hover:border-[#4F8CFF]/40 hover:shadow-[0_0_20px_rgba(79,140,255,0.25)]"
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
    >
      <Link
        href={`/discover/${agent.id}`}
        className="flex flex-1 flex-col outline-none"
        aria-label={`View ${agent.name}`}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex min-w-0 flex-1 gap-3">
            {agent.logoUrl ? (
              <Image
                src={agent.logoUrl}
                alt=""
                width={48}
                height={48}
                className="h-12 w-12 shrink-0 rounded-xl object-cover"
              />
            ) : (
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#0E1322] text-2xl">
                🤖
              </div>
            )}
            <div className="min-w-0 flex-1">
              <h2 className="truncate font-semibold text-[#F5F7FA] group-hover:text-[#4F8CFF]">
                {agent.name}
              </h2>
              <span
                className={`mt-1 inline-block rounded-md px-2 py-0.5 text-xs font-medium ${getCategoryStyle(agent.category)}`}
              >
                {categoryLabel}
              </span>
            </div>
          </div>
          <div
            className="shrink-0"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
            }}
          >
            <FavoriteButton agentId={agent.id} />
          </div>
        </div>
        <p className="mt-3 line-clamp-2 text-sm text-[#9AA4B2]">
          {agent.description || 'No description.'}
        </p>
        <div className="mt-4 flex items-center gap-2 text-sm">
          <span className="flex items-center gap-1 text-amber-400">
            <span aria-hidden>★</span>
            <span>{rating}</span>
          </span>
          <span className="text-slate-600">·</span>
          <span className="text-[#9AA4B2]">
            {agent.reviewCount ?? 0} review{(agent.reviewCount ?? 0) !== 1 ? 's' : ''}
          </span>
        </div>
      </Link>

      {/* Hover: floating card */}
      <AnimatePresence>
        {hover && (
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.96 }}
            transition={{ duration: 0.2 }}
            className="absolute inset-0 z-10 flex flex-col rounded-2xl border border-[#4F8CFF]/30 bg-[#0E1322] p-4 shadow-[0_0_24px_rgba(79,140,255,0.2)]"
          >
            <div className="flex items-start justify-between gap-2">
              <h3 className="font-semibold text-[#F5F7FA]">{agent.name}</h3>
              <button
                type="button"
                onClick={(e) => { e.preventDefault(); e.stopPropagation(); speak(); }}
                className="rounded-lg p-1.5 text-[#9AA4B2] hover:bg-[#4F8CFF]/20 hover:text-[#4F8CFF]"
                aria-label="Read description aloud"
              >
                <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.536 8.464a5 5 0 010 7.072m2.828-9.9a9 9 0 010 12.728M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z" />
                </svg>
              </button>
            </div>
            <p className="mt-2 line-clamp-3 text-xs text-[#9AA4B2]">
              {agent.description || 'No description.'}
            </p>
            <p className="mt-2 text-[10px] font-medium uppercase text-[#4F8CFF]">
              Best for: {bestUseCase}
            </p>
            {tags.length > 0 && (
              <div className="mt-2 flex flex-wrap gap-1">
                {tags.map((t) => (
                  <span
                    key={t}
                    className="rounded px-1.5 py-0.5 text-[10px] bg-[rgba(255,255,255,0.06)] text-[#9AA4B2]"
                  >
                    {t}
                  </span>
                ))}
              </div>
            )}
            <Link
              href={`/discover/${agent.id}`}
              className="mt-auto pt-3 text-xs font-medium text-[#4F8CFF] hover:text-[#7C5CFF]"
            >
              View agent →
            </Link>
          </motion.div>
        )}
      </AnimatePresence>
    </article>
  );
}
