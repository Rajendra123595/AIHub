'use client';

import { useQuery } from '@tanstack/react-query';
import Image from 'next/image';
import Link from 'next/link';
import { FavoriteButton } from '@/components/favorites/FavoriteButton';
import { ReviewList } from '@/components/reviews/ReviewList';
import { ReviewForm } from '@/components/reviews/ReviewForm';
import type { Agent } from '@/types/agent';

const CATEGORY_STYLES: Record<string, string> = {
  coding: 'bg-indigo-500/20 text-indigo-400',
  writing: 'bg-amber-500/20 text-amber-400',
  image: 'bg-violet-500/20 text-violet-400',
  productivity: 'bg-emerald-500/20 text-emerald-400',
};

function getCategoryStyle(category: string): string {
  const key = (category || '').toLowerCase();
  return CATEGORY_STYLES[key] ?? 'bg-slate-600/20 text-slate-400';
}

function normalizeExternalUrl(url: string): string {
  const trimmed = (url || '').trim();
  if (!trimmed) return '';
  if (trimmed.startsWith('http://') || trimmed.startsWith('https://')) return trimmed;
  return `https://${trimmed}`;
}

async function fetchAgent(id: string): Promise<Agent | null> {
  const res = await fetch(`/api/agents/${id}`);
  if (!res.ok) return null;
  return res.json();
}

export function AgentDetail({ agentId }: { agentId: string }) {
  const { data: agent, isLoading } = useQuery({
    queryKey: ['agent', agentId],
    queryFn: () => fetchAgent(agentId),
  });

  if (isLoading) {
    return (
      <div className="space-y-8">
        <div className="h-8 w-32 animate-pulse rounded bg-slate-700" />
        <div className="h-64 animate-pulse rounded-2xl bg-slate-800" />
      </div>
    );
  }

  if (!agent) {
    return (
      <div className="rounded-2xl border border-slate-700 bg-slate-800/50 p-12 text-center">
        <p className="text-slate-400">Agent not found.</p>
        <Link href="/discover" className="mt-4 inline-block text-indigo-400 hover:underline">
          ← Back to Explore Agents
        </Link>
      </div>
    );
  }

  const categoryLabel = (agent.category || 'Other').replace(/^\w/, (c) => c.toUpperCase());
  const rating = typeof agent.rating === 'number' ? agent.rating.toFixed(1) : '-';

  return (
    <div className="mx-auto max-w-4xl space-y-10">
      <Link
        href="/discover"
        className="inline-flex items-center gap-1 text-sm text-slate-400 transition-colors hover:text-white"
      >
        ← Back to Explore Agents
      </Link>

      {/* Hero */}
      <header className="rounded-2xl border border-slate-700/80 bg-slate-800/50 p-6 shadow-lg sm:p-8">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex gap-4">
            {agent.logoUrl ? (
              <Image
                src={agent.logoUrl}
                alt=""
                width={96}
                height={96}
                className="h-20 w-20 shrink-0 rounded-2xl object-cover sm:h-24 sm:w-24"
              />
            ) : (
              <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl bg-slate-700 text-4xl sm:h-24 sm:w-24">
                🤖
              </div>
            )}
            <div className="min-w-0 flex-1">
              <h1 className="text-2xl font-bold text-white sm:text-3xl">{agent.name}</h1>
              <span
                className={`mt-2 inline-block rounded-lg px-2.5 py-1 text-sm font-medium ${getCategoryStyle(agent.category)}`}
              >
                {categoryLabel}
              </span>
              <p className="mt-3 text-slate-400">{agent.description}</p>
              <div className="mt-3 flex flex-wrap items-center gap-3 text-sm">
                <span className="flex items-center gap-1 text-amber-400">
                  <span aria-hidden>★</span>
                  <span>{rating}</span>
                </span>
                <span className="text-slate-500">
                  {(agent.reviewCount ?? 0)} review{(agent.reviewCount ?? 0) !== 1 ? 's' : ''}
                </span>
                {agent.creatorName && (
                  <>
                    <span className="text-slate-600">·</span>
                    <span className="text-slate-400">
                      by <span className="text-slate-300">{agent.creatorName}</span>
                    </span>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Action buttons */}
        <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-slate-700/80 pt-6">
          <FavoriteButton agentId={agentId} variant="button" />
          {agent.websiteUrl ? (
            <a
              href={normalizeExternalUrl(agent.websiteUrl)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 font-medium text-white transition-colors hover:bg-indigo-500"
            >
              Try Agent
            </a>
          ) : (
            <Link
              href="/chat"
              className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 font-medium text-white transition-colors hover:bg-indigo-500"
            >
              Try in Chat
            </Link>
          )}
          {agent.websiteUrl ? (
            <a
              href={normalizeExternalUrl(agent.websiteUrl)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-xl border border-slate-600 bg-slate-800 px-4 py-2.5 font-medium text-white transition-colors hover:border-slate-500 hover:bg-slate-700"
            >
              Visit External Link
            </a>
          ) : (
            <span
              className="inline-flex cursor-not-allowed items-center gap-2 rounded-xl border border-slate-700 bg-slate-800/60 px-4 py-2.5 font-medium text-slate-500"
              aria-disabled="true"
            >
              Demo not available
            </span>
          )}
          {agent.apiDocsUrl?.trim() ? (
            <a
              href={normalizeExternalUrl(agent.apiDocsUrl)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-xl border border-slate-600 bg-slate-800 px-4 py-2.5 font-medium text-white transition-colors hover:border-slate-500 hover:bg-slate-700"
            >
              View API Docs
            </a>
          ) : (
            <span
              className="inline-flex cursor-not-allowed items-center gap-2 rounded-xl border border-slate-700 bg-slate-800/60 px-4 py-2.5 font-medium text-slate-500"
              aria-disabled="true"
            >
              API Docs not available
            </span>
          )}
        </div>
      </header>

      {/* Long description */}
      {agent.longDescription && (
        <section className="rounded-2xl border border-slate-700/80 bg-slate-800/30 p-6 sm:p-8">
          <h2 className="text-lg font-semibold text-white">About</h2>
          <p className="mt-3 text-slate-400 leading-relaxed">{agent.longDescription}</p>
        </section>
      )}

      {/* Reviews */}
      <section className="rounded-2xl border border-slate-700/80 bg-slate-800/30 p-6 sm:p-8">
        <ReviewList agentId={agentId} />
        <div className="mt-8">
          <ReviewForm agentId={agentId} />
        </div>
      </section>
    </div>
  );
}
