'use client';

import { useQuery } from '@tanstack/react-query';

async function fetchReviews(agentId: string) {
  const res = await fetch(`/api/agents/${agentId}/reviews`);
  if (!res.ok) return [];
  const { data } = await res.json();
  return data ?? [];
}

export function ReviewList({ agentId }: { agentId: string }) {
  const { data: reviews = [], isLoading } = useQuery({
    queryKey: ['reviews', agentId],
    queryFn: () => fetchReviews(agentId),
  });

  if (isLoading) return <div className="animate-pulse h-24 bg-slate-800 rounded-lg" />;
  if (!reviews.length) return <p className="text-slate-500">No reviews yet.</p>;

  return (
    <div>
      <h2 className="text-xl font-semibold mb-4">Reviews</h2>
      <ul className="space-y-4">
        {reviews.map((r: { id: string; userName: string; rating: number; body: string }) => (
          <li key={r.id} className="rounded-lg border border-slate-700 p-4">
            <div className="flex justify-between">
              <span className="font-medium">{r.userName}</span>
              <span className="text-amber-400">★ {r.rating}</span>
            </div>
            <p className="text-slate-400 mt-1">{r.body}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}
