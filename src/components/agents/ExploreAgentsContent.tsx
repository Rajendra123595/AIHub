'use client';

import { useState, useEffect } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { AgentGrid } from './AgentGrid';

const CATEGORIES = [
  { value: '', label: 'All' },
  { value: 'coding', label: 'Coding' },
  { value: 'writing', label: 'Writing' },
  { value: 'image', label: 'Image' },
  { value: 'productivity', label: 'Productivity' },
] as const;

export function ExploreAgentsContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [category, setCategory] = useState('');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    setCategory(searchParams.get('category') ?? '');
    setSearchQuery(searchParams.get('q') ?? '');
  }, [searchParams]);

  const updateUrl = (cat: string, q: string) => {
    const params = new URLSearchParams();
    if (cat) params.set('category', cat);
    if (q.trim()) params.set('q', q.trim());
    const query = params.toString();
    router.replace(query ? `/discover?${query}` : '/discover', { scroll: false });
  };

  const handleCategoryChange = (value: string) => {
    setCategory(value);
    updateUrl(value, searchQuery);
  };

  const handleSearchChange = (value: string) => {
    setSearchQuery(value);
    updateUrl(category, value);
  };

  return (
    <div className="space-y-8">
      <header>
        <h1 className="text-3xl font-bold text-white md:text-4xl">Explore Agents</h1>
        <p className="mt-2 text-slate-400">
          Browse AI agents from Firebase. Filter by category or search by name and description.
        </p>
      </header>

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex-1">
          <label htmlFor="explore-search" className="sr-only">
            Search agents
          </label>
          <input
            id="explore-search"
            type="search"
            value={searchQuery}
            onChange={(e) => handleSearchChange(e.target.value)}
            placeholder="Search by name or description..."
            className="w-full rounded-xl border border-slate-600 bg-slate-800/80 px-4 py-3 text-white placeholder-slate-500 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
          />
        </div>
        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map(({ value, label }) => (
            <button
              key={value || 'all'}
              type="button"
              onClick={() => handleCategoryChange(value)}
              className={`rounded-lg px-4 py-2 text-sm font-medium transition-colors ${
                category === value
                  ? 'bg-indigo-600 text-white'
                  : 'bg-slate-800 text-slate-400 hover:bg-slate-700 hover:text-white'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <AgentGrid
        category={category || undefined}
        searchQuery={searchQuery.trim() || undefined}
      />
    </div>
  );
}
