import { AIEcosystemViz } from '@/components/viz/AIEcosystemViz';

export default function EcosystemPage() {
  return (
    <main className="container mx-auto px-4 py-8">
      <div className="mb-6 text-center">
        <h1 className="text-3xl font-bold text-white">AI Ecosystem</h1>
        <p className="mt-2 text-slate-400">
          Explore how AI agents connect by category. Click a node to open details and listen.
        </p>
      </div>
      <div className="h-[calc(100vh-12rem)] min-h-[520px]">
        <AIEcosystemViz />
      </div>
    </main>
  );
}
