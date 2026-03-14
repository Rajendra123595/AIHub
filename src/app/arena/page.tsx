import { AgentArena } from '@/components/arena/AgentArena';
import { PageWithParticles } from '@/components/ui/PageWithParticles';

export default function ArenaPage() {
  return (
    <PageWithParticles>
      <main className="relative container mx-auto min-h-[calc(100vh-8rem)] px-4 py-6">
        <AgentArena />
      </main>
    </PageWithParticles>
  );
}
