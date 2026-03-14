import { WorkflowSimulator } from '@/components/viz/WorkflowSimulator';

export default function WorkflowPage() {
  return (
    <main className="container mx-auto px-4 py-8">
      <div className="mb-6 text-center">
        <h1 className="text-3xl font-bold text-white">AI Workflow Simulator</h1>
        <p className="mt-2 text-slate-400 text-sm">
          Select agents to build a pipeline. Run it to see data packets flow between the tools.
        </p>
      </div>
      <WorkflowSimulator />
    </main>
  );
}

