import Link from 'next/link';
import { AIUniverse } from '@/components/AIUniverse';
import { PageWithParticles } from '@/components/ui/PageWithParticles';

export default function HomePage() {
  return (
    <PageWithParticles>
      <main className="min-h-screen">
        <section className="container mx-auto px-4 pt-8">
          <AIUniverse />
        </section>

        {/* Hero */}
        <section className="container mx-auto px-4 pt-10 pb-8 text-center">
          <h1 className="text-4xl font-bold tracking-tight text-[#F5F7FA] md:text-5xl">
            AIHub
          </h1>
          <p className="mt-3 text-lg text-[#9AA4B2] max-w-2xl mx-auto">
            Discover, evaluate, and integrate AI agents into your workflow.
          </p>
          <div className="mt-6 flex gap-3 justify-center flex-wrap">
            <Link
              href="/discover"
              className="btn-primary-ai px-5 py-2.5 rounded-lg font-medium text-sm text-white"
            >
              Discover Agents
            </Link>
            <Link
              href="/search"
              className="px-5 py-2.5 rounded-lg border border-[rgba(255,255,255,0.12)] bg-[#121826] font-medium text-sm text-[#F5F7FA] hover:border-[#4F8CFF]/50 hover:shadow-ai-glow transition-all"
            >
              AI Search
            </Link>
            <Link
              href="/chat"
              className="px-5 py-2.5 rounded-lg border border-[rgba(255,255,255,0.12)] bg-[#121826] font-medium text-sm text-[#F5F7FA] hover:border-[#2EE6D6]/50 transition-all"
            >
              AI Assistant
            </Link>
          </div>
        </section>

        {/* Featured sections */}
        <section className="container mx-auto px-4 pb-10">
          <div className="grid gap-6 md:grid-cols-3">
            <div className="ai-card rounded-2xl p-6 text-left hover:shadow-ai-glow transition-shadow">
              <h2 className="text-lg font-semibold text-[#F5F7FA]">Featured agents</h2>
              <p className="mt-2 text-sm text-[#9AA4B2]">
                Explore curated coding, writing, and productivity agents selected from the ecosystem.
              </p>
              <Link
                href="/discover"
                className="mt-4 inline-flex text-sm font-medium text-[#4F8CFF] hover:text-[#7C5CFF]"
              >
                Browse agents →
              </Link>
            </div>
            <div className="ai-card rounded-2xl p-6 text-left hover:shadow-ai-glow transition-shadow">
              <h2 className="text-lg font-semibold text-[#F5F7FA]">AI search</h2>
              <p className="mt-2 text-sm text-[#9AA4B2]">
                Ask in natural language and get matched with the best tools for your use case.
              </p>
              <Link
                href="/search"
                className="mt-4 inline-flex text-sm font-medium text-[#4F8CFF] hover:text-[#7C5CFF]"
              >
                Start searching →
              </Link>
            </div>
            <div className="ai-card rounded-2xl p-6 text-left hover:shadow-ai-glow transition-shadow">
              <h2 className="text-lg font-semibold text-[#F5F7FA]">Developer analytics</h2>
              <p className="mt-2 text-sm text-[#9AA4B2]">
                Track adoption, reviews, and categories for your published agents in one dashboard.
              </p>
              <Link
                href="/dashboard/analytics"
                className="mt-4 inline-flex text-sm font-medium text-[#4F8CFF] hover:text-[#7C5CFF]"
              >
                View analytics →
              </Link>
            </div>
          </div>
        </section>

        {/* Quick access */}
        <section className="container mx-auto px-4 pb-12">
          <h2 className="text-base font-semibold text-[#F5F7FA] mb-4 text-center">
            Quick access
          </h2>
          <div className="grid gap-4 md:grid-cols-4">
            <Link
              href="/discover"
              className="ai-card rounded-xl p-4 text-sm text-[#9AA4B2] hover:border-[#4F8CFF]/30 hover:shadow-ai-glow transition-all hover:text-[#F5F7FA]"
            >
              Explore agents
            </Link>
            <Link
              href="/search"
              className="ai-card rounded-xl p-4 text-sm text-[#9AA4B2] hover:border-[#4F8CFF]/30 hover:shadow-ai-glow transition-all hover:text-[#F5F7FA]"
            >
              AI-powered search
            </Link>
            <Link
              href="/chat"
              className="ai-card rounded-xl p-4 text-sm text-[#9AA4B2] hover:border-[#4F8CFF]/30 hover:shadow-ai-glow transition-all hover:text-[#F5F7FA]"
            >
              Talk to AI assistant
            </Link>
            <Link
              href="/dashboard"
              className="ai-card rounded-xl p-4 text-sm text-[#9AA4B2] hover:border-[#4F8CFF]/30 hover:shadow-ai-glow transition-all hover:text-[#F5F7FA]"
            >
              Developer dashboard
            </Link>
          </div>
        </section>
      </main>
    </PageWithParticles>
  );
}
