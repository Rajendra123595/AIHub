'use client';

import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { useMemo } from 'react';
import { AgentCard } from './AgentCard';
import type { Agent } from '@/types/agent';

async function fetchAgents(options: {
  favoritesOnly?: boolean;
  category?: string;
}): Promise<Agent[]> {
  if (options.favoritesOnly) {
    const res = await fetch('/api/favorites');
    if (!res.ok) return [];
    const { agentIds } = await res.json();
    if (!agentIds?.length) return [];
    const ids = agentIds.slice(0, 50).join(',');
    const listRes = await fetch(`/api/agents?ids=${encodeURIComponent(ids)}`);
    if (!listRes.ok) return [];
    const { data } = await listRes.json();
    const list = (data ?? []) as Agent[];
    const byId = new Map(list.map((a) => [a.id, a]));
    return agentIds.map((id: string) => byId.get(id)).filter(Boolean) as Agent[];
  }
  const params = new URLSearchParams({ limit: '48' });
  if (options.category) params.set('category', options.category);
  const res = await fetch(`/api/agents?${params}`);
  if (!res.ok) return [];
  const { data } = await res.json();
  return (data ?? []) as Agent[];
}

function filterBySearch(agents: Agent[], query: string): Agent[] {
  if (!query.trim()) return agents;
  const lower = query.toLowerCase();
  return agents.filter(
    (a) =>
      a.name?.toLowerCase().includes(lower) ||
      a.description?.toLowerCase().includes(lower) ||
      a.category?.toLowerCase().includes(lower)
  );
}

interface AgentGridProps {
  favoritesOnly?: boolean;
  category?: string;
  searchQuery?: string;
}

export function AgentGrid({ favoritesOnly, category, searchQuery }: AgentGridProps) {
  const { data: agents = [], isLoading } = useQuery({
    queryKey: ['agents', favoritesOnly ? 'favorites' : 'list', category ?? 'all'],
    queryFn: () => fetchAgents({ favoritesOnly, category }),
  });

  const filtered = useMemo(
    () => (searchQuery ? filterBySearch(agents, searchQuery) : agents),
    [agents, searchQuery]
  );

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {[...Array(8)].map((_, i) => (
          <div
            key={i}
            className="h-48 rounded-2xl border border-slate-700/50 bg-slate-800/50 animate-pulse"
          />
        ))}
      </div>
    );
  }

  if (!filtered.length) {
    return (
      <div className="rounded-2xl border border-slate-700/50 bg-slate-800/30 py-16 text-center">
        <p className="text-slate-400">
          {searchQuery
            ? 'No agents match your search. Try a different query or category.'
            : favoritesOnly
              ? 'No favorites yet. Save agents from Explore or agent pages to see them here.'
              : 'No agents found. Be the first to submit one from the Developer Dashboard.'}
        </p>
        {favoritesOnly && (
          <Link
            href="/discover"
            className="mt-4 inline-block rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-indigo-500"
          >
            Explore agents
          </Link>
        )}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {filtered.map((agent) => (
        <AgentCard key={agent.id} agent={agent} />
      ))}
    </div>
  );
}
