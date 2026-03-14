'use client';

import { useQuery } from '@tanstack/react-query';
import { AgentForm } from '@/components/agents/AgentForm';

async function fetchAgent(agentId: string) {
  const res = await fetch(`/api/agents/${agentId}`);
  if (!res.ok) throw new Error('Agent not found');
  return res.json();
}

export function EditAgentForm({ agentId }: { agentId: string }) {
  const { data: agent, isLoading, error } = useQuery({
    queryKey: ['agent', agentId],
    queryFn: () => fetchAgent(agentId),
    enabled: !!agentId,
  });

  if (isLoading) {
    return (
      <div className="max-w-xl space-y-4">
        <div className="h-10 animate-pulse rounded-lg bg-slate-800" />
        <div className="h-24 animate-pulse rounded-lg bg-slate-800" />
        <div className="h-10 animate-pulse rounded-lg bg-slate-800" />
      </div>
    );
  }

  if (error || !agent) {
    return (
      <p className="text-amber-400">
        Could not load this agent. It may have been deleted or you don&apos;t have access.
      </p>
    );
  }

  return (
    <AgentForm
      agentId={agentId}
      initialValues={{
        name: agent.name,
        description: agent.description,
        category: agent.category,
        apiDocsUrl: agent.apiDocsUrl,
        websiteUrl: agent.websiteUrl,
        tags: Array.isArray(agent.tags) ? agent.tags : [],
      }}
    />
  );
}
