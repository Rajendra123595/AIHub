import { AgentTable } from '@/components/dashboard/AgentTable';
import Link from 'next/link';

export default function DashboardAgentsPage() {
  return (
    <>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">My Agents</h1>
        <Link
          href="/dashboard/agents/new"
          className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500"
        >
          Submit Agent
        </Link>
      </div>
      <AgentTable />
    </>
  );
}
