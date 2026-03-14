'use client';

import { useSearchParams } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { Suspense } from 'react';
import Link from 'next/link';

const CATEGORY_LABELS: Record<string, string> = {
  coding: 'Coding',
  writing: 'Writing',
  image: 'Image',
  video: 'Video',
  voice: 'Voice',
  productivity: 'Productivity',
  research: 'Research',
  design: 'Design',
  marketing: 'Marketing',
  startup: 'Startup',
};

type SearchResponse = {
  agentIds: string[];
  snippets: Record<string, string>;
  suggestedCategories?: string[];
  results?: { id: string; name: string; category?: string; snippet: string }[];
  suggestion?: string;
  error?: string;
  code?: string;
};

async function semanticSearch(q: string): Promise<SearchResponse> {
  const res = await fetch('/api/search', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ query: q }),
  });
  const data = await res.json();
  if (!res.ok) return { agentIds: [], snippets: {}, suggestedCategories: [], results: [] };
  return data;
}

function ResultsInner() {
  const searchParams = useSearchParams();
  const q = searchParams.get('q') ?? '';

  const { data, isLoading } = useQuery({
    queryKey: ['search', q],
    queryFn: () => semanticSearch(q),
    enabled: !!q.trim(),
  });

  if (!q.trim()) {
    return (
      <p className="text-slate-400">
        Enter a natural language query above. Gemini will infer relevant categories and match agents.
      </p>
    );
  }

  if (isLoading) {
    return (
      <div className="space-y-4">
        <div className="h-10 w-48 animate-pulse rounded-lg bg-slate-800" />
        <div className="grid gap-4 sm:grid-cols-2">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-28 animate-pulse rounded-xl bg-slate-800" />
          ))}
        </div>
      </div>
    );
  }

  const suggestedCategories = data?.suggestedCategories ?? [];
  const results = data?.results ?? [];
  const agentIds = data?.agentIds ?? [];
  const snippets = data?.snippets ?? {};
  const noGemini = data?.code === 'NO_GEMINI';

  if (noGemini && data?.error) {
    return (
      <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 text-amber-200">
        {data.error}
      </div>
    );
  }

  if (!results.length && !agentIds.length) {
    const suggestionText = data?.suggestion ?? 'No agents matched your search. Try different words or browse by category on Explore Agents.';
    return (
      <div className="space-y-4">
        {suggestedCategories.length > 0 && (
          <div>
            <p className="mb-2 text-sm text-slate-400">Suggested categories from your query:</p>
            <div className="flex flex-wrap gap-2">
              {suggestedCategories.map((cat) => (
                <span
                  key={cat}
                  className="rounded-lg bg-slate-700 px-3 py-1 text-sm text-slate-300"
                >
                  {CATEGORY_LABELS[cat] ?? cat}
                </span>
              ))}
            </div>
          </div>
        )}
        <p className="text-slate-400">{suggestionText}</p>
      </div>
    );
  }

  const list = results.length
    ? results
    : agentIds.map((id) => ({
        id,
        name: id,
        category: undefined as string | undefined,
        snippet: snippets[id] ?? '',
      }));

  return (
    <div className="space-y-6">
      {suggestedCategories.length > 0 && (
        <div>
          <p className="mb-2 text-sm font-medium text-slate-400">
            Relevant categories from your query
          </p>
          <div className="flex flex-wrap gap-2">
            {suggestedCategories.map((cat) => (
              <span
                key={cat}
                className="rounded-lg bg-indigo-500/20 px-3 py-1.5 text-sm font-medium text-indigo-300"
              >
                {CATEGORY_LABELS[cat] ?? cat}
              </span>
            ))}
          </div>
        </div>
      )}

      <div>
        <p className="mb-3 text-sm font-medium text-slate-400">
          {list.length} result{list.length !== 1 ? 's' : ''}
        </p>
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {list.map((item) => (
            <li key={item.id}>
              <Link
                href={`/discover/${item.id}`}
                className="block rounded-xl border border-slate-700 bg-slate-800/50 p-4 transition-colors hover:border-indigo-500/50 hover:bg-slate-800/80"
              >
                <h3 className="font-semibold text-white">{item.name}</h3>
                {item.category && (
                  <span className="mt-1 inline-block text-xs text-slate-500">
                    {CATEGORY_LABELS[item.category] ?? item.category}
                  </span>
                )}
                {item.snippet && (
                  <p className="mt-2 line-clamp-2 text-sm text-slate-400">{item.snippet}</p>
                )}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

export function SearchResults() {
  return (
    <Suspense fallback={<div className="h-32 animate-pulse rounded-xl bg-slate-800" />}>
      <ResultsInner />
    </Suspense>
  );
}
