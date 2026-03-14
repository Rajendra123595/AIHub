import { EditAgentForm } from '@/components/dashboard/EditAgentForm';

export default async function EditAgentPage({
  params,
}: {
  params: Promise<{ agentId: string }>;
}) {
  const { agentId } = await params;
  return (
    <>
      <h1 className="text-3xl font-bold mb-6">Edit Agent</h1>
      <EditAgentForm agentId={agentId} />
    </>
  );
}
