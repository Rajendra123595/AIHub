'use client';

import { useUser } from '@clerk/nextjs';
import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';

export const FAVORITES_QUERY_KEY = ['favorites'] as const;

async function fetchFavoriteIds(): Promise<string[]> {
  const res = await fetch('/api/favorites');
  if (!res.ok) return [];
  const { agentIds } = await res.json();
  return Array.isArray(agentIds) ? agentIds : [];
}

interface FavoriteButtonProps {
  agentId: string;
  /** Show "Add to Favorites" / "Remove from Favorites" text (for detail page) */
  variant?: 'icon' | 'button';
}

export function FavoriteButton({ agentId, variant = 'icon' }: FavoriteButtonProps) {
  const { isSignedIn } = useUser();
  const queryClient = useQueryClient();
  const [loading, setLoading] = useState(false);

  const { data: agentIds = [] } = useQuery({
    queryKey: FAVORITES_QUERY_KEY,
    queryFn: fetchFavoriteIds,
    enabled: isSignedIn ?? false,
  });

  const favorited = agentIds.includes(agentId);

  if (!isSignedIn) return null;

  const toggle = async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/agents/${agentId}/favorite`, { method: 'POST' });
      if (!res.ok) return;
      await queryClient.invalidateQueries({ queryKey: FAVORITES_QUERY_KEY });
    } finally {
      setLoading(false);
    }
  };

  if (variant === 'button') {
    return (
      <button
        type="button"
        onClick={toggle}
        disabled={loading}
        className="inline-flex items-center gap-2 rounded-xl border border-slate-600 bg-slate-800 px-4 py-2.5 font-medium text-white transition-colors hover:border-indigo-500 hover:bg-slate-700 disabled:opacity-50"
        aria-label={favorited ? 'Remove from favorites' : 'Add to favorites'}
      >
        <span>{favorited ? '❤️' : '🤍'}</span>
        <span>{favorited ? 'Remove from Favorites' : 'Add to Favorites'}</span>
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={toggle}
      disabled={loading}
      className="p-2 rounded-lg hover:bg-slate-700 disabled:opacity-50"
      title={favorited ? 'Remove from favorites' : 'Add to favorites'}
      aria-label={favorited ? 'Remove from favorites' : 'Add to favorites'}
    >
      {favorited ? '❤️' : '🤍'}
    </button>
  );
}
