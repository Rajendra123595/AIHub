import { auth } from '@clerk/nextjs/server';
import { redirect } from 'next/navigation';
import { AgentGrid } from '@/components/agents/AgentGrid';

export default async function FavoritesPage() {
  const { userId } = await auth();
  if (!userId) redirect('/sign-in');

  return (
    <main className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white">My Favorites</h1>
        <p className="mt-1 text-sm text-slate-400">
          Agents you’ve saved. Click the heart on any agent to add or remove it.
        </p>
      </div>
      <AgentGrid favoritesOnly />
    </main>
  );
}
