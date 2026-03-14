'use client';

import { useQuery } from '@tanstack/react-query';
import Link from 'next/link';

async function fetchStats() {
  const [pubRes, myRes] = await Promise.all([
    fetch('/api/agents?limit=100'),
    fetch('/api/agents?creator=me&limit=100'),
  ]);
  const pubData = pubRes.ok ? await pubRes.json() : { data: [] };
  const myData = myRes.ok ? await myRes.json() : { data: [] };
  return {
    total: pubData.data?.length ?? 0,
    mine: myData.data?.length ?? 0,
  };
}

export function StatsCards() {
  const { data } = useQuery({ queryKey: ['dashboard-stats'], queryFn: fetchStats });
  const total = data?.total ?? 0;

  const mine = data?.mine ?? 0;

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      <div className="rounded-xl border border-slate-700 bg-slate-800/50 p-6">
        <h3 className="text-slate-400 text-sm font-medium">Published on marketplace</h3>
        <p className="text-3xl font-bold mt-1 text-white">{total}</p>
      </div>
      <Link
        href="/dashboard/agents"
        className="rounded-xl border border-slate-700 bg-slate-800/50 p-6 hover:bg-slate-800/70 transition-colors"
      >
        <h3 className="text-slate-400 text-sm font-medium">My submitted agents</h3>
        <p className="text-3xl font-bold mt-1 text-white">{mine}</p>
        <p className="text-xs text-indigo-400 mt-2">View and manage</p>
      </Link>
      <Link
        href="/dashboard/agents/new"
        className="rounded-xl border border-indigo-500/50 bg-indigo-500/10 p-6 hover:bg-indigo-500/20 transition-colors"
      >
        <h3 className="text-indigo-300 text-sm font-medium">Submit new agent</h3>
        <p className="text-lg font-semibold mt-1 text-indigo-200">Add to marketplace</p>
        <p className="text-xs text-indigo-400/80 mt-2">Name, description, category, API & demo link</p>
      </Link>
    </div>
  );
}
