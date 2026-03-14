import { MissionControlDashboard } from '@/components/mission-control/MissionControlDashboard';
import { PageWithParticles } from '@/components/ui/PageWithParticles';

export default function MissionControlPage() {
  return (
    <PageWithParticles>
      <main className="relative min-h-[calc(100vh-8rem)] p-4 md:p-6">
        <MissionControlDashboard />
      </main>
    </PageWithParticles>
  );
}
