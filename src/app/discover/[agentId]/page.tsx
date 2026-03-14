import { AgentDetail } from '@/components/agents/AgentDetail';

export default async function AgentDetailPage({
  params,
}: {
  params: Promise<{ agentId: string }>;
}) {
  const { agentId } = await params;
  return (
    <main className="container mx-auto px-4 py-8">
      <AgentDetail agentId={agentId} />
    </main>
  );
}
