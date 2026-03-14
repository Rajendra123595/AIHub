'use client';

import { useQuery } from '@tanstack/react-query';
import Link from 'next/link';

type AgentRow = {
  id: string;
  name: string;
  description?: string;
  category?: string;
  status?: string;
  websiteUrl?: string;
  apiDocsUrl?: string;
  updatedAt?: number;
};

async function fetchMyAgents(): Promise<AgentRow[]> {
  const res = await fetch('/api/agents?creator=me&limit=50');
  if (!res.ok) {
    if (res.status === 401) return [];
    throw new Error('Failed to load agents');
  }
  const { data } = await res.json();
  return data ?? [];
}

export function AgentTable() {
  const { data: agents = [], isLoading, error } = useQuery({
    queryKey: ['my-agents'],
    queryFn: fetchMyAgents,
  });

  if (isLoading) {
    return (
      <div className="rounded-xl border border-slate-700 overflow-hidden">
        <div className="animate-pulse h-12 bg-slate-800/50" />
        <div className="animate-pulse h-16 bg-slate-800/30" />
        <div className="animate-pulse h-16 bg-slate-800/30" />
        <div className="animate-pulse h-16 bg-slate-800/30" />
      </div>
    );
  }

  if (error) {
    return (
      <p className="text-amber-400">
        Failed to load your agents. Please refresh the page.
      </p>
    );
  }

  if (!agents.length) {
    return (
      <div className="rounded-xl border border-slate-700 bg-slate-800/30 p-8 text-center">
        <p className="text-slate-400 mb-4">
          You have not submitted any agents yet.
        </p>
        <Link
          href="/dashboard/agents/new"
          className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-500"
        >
          Submit your first agent
        </Link>
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-slate-700 overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[600px]">
          <thead className="bg-slate-800/80 text-left text-sm text-slate-400">
            <tr>
              <th className="px-4 py-3 font-medium">Name</th>
              <th className="px-4 py-3 font-medium">Category</th>
              <th className="px-4 py-3 font-medium">Status</th>
              <th className="px-4 py-3 font-medium">Links</th>
              <th className="px-4 py-3 font-medium text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-700">
            {agents.map((agent) => (
              <tr key={agent.id} className="bg-slate-800/30 hover:bg-slate-800/50">
                <td className="px-4 py-3">
                  <div>
                    <span className="font-medium text-white">{agent.name}</span>
                    {agent.description && (
                      <p className="text-xs text-slate-500 mt-0.5 line-clamp-1">
                        {agent.description}
                      </p>
                    )}
                  </div>
                </td>
                <td className="px-4 py-3">
                  <span className="rounded-full bg-slate-700 px-2 py-0.5 text-xs text-slate-300">
                    {agent.category ?? '—'}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <span
                    className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                      agent.status === 'published'
                        ? 'bg-emerald-500/20 text-emerald-400'
                        : 'bg-amber-500/20 text-amber-400'
                    }`}
                  >
                    {agent.status ?? 'draft'}
                  </span>
                </td>
                <td className="px-4 py-3 text-xs text-slate-400">
                  <div className="flex flex-wrap gap-2">
                    {agent.websiteUrl && (
                      <a
                        href={agent.websiteUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-indigo-400 hover:underline"
                      >
                        Demo
                      </a>
                    )}
                    {agent.apiDocsUrl && (
                      <a
                        href={agent.apiDocsUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-indigo-400 hover:underline"
                      >
                        API
                      </a>
                    )}
                    {!agent.websiteUrl && !agent.apiDocsUrl && '—'}
                  </div>
                </td>
                <td className="px-4 py-3 text-right">
                  <div className="flex justify-end gap-2">
                    <Link
                      href={`/agents/${agent.id}`}
                      className="text-slate-400 hover:text-white text-sm"
                    >
                      View
                    </Link>
                    <Link
                      href={`/dashboard/agents/${agent.id}/edit`}
                      className="text-indigo-400 hover:underline text-sm font-medium"
                    >
                      Edit
                    </Link>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
