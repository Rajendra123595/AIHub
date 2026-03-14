'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

const categories = [
  'Coding',
  'Writing',
  'Image',
  'Video',
  'Voice',
  'Productivity',
  'Research',
  'Design',
  'Marketing',
  'Startup',
];

interface AgentFormProps {
  agentId?: string;
  initialValues?: {
    name?: string;
    description?: string;
    category?: string;
    apiDocsUrl?: string;
    websiteUrl?: string;
    tags?: string[];
  };
}

export function AgentForm({ agentId, initialValues }: AgentFormProps) {
  const router = useRouter();
  const [name, setName] = useState(initialValues?.name ?? '');
  const [description, setDescription] = useState(initialValues?.description ?? '');
  const [category, setCategory] = useState(initialValues?.category ?? '');
  const [apiEndpoint, setApiEndpoint] = useState(initialValues?.apiDocsUrl ?? '');
  const [demoLink, setDemoLink] = useState(initialValues?.websiteUrl ?? '');
  const [tags, setTags] = useState(initialValues?.tags?.join(', ') ?? '');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const slug = name.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '');
      const tagsList = tags.split(',').map((t) => t.trim()).filter(Boolean);

      if (agentId) {
        const res = await fetch(`/api/agents/${agentId}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name,
            description,
            category: category || undefined,
            tags: tagsList,
            apiDocsUrl: apiEndpoint.trim() || undefined,
            websiteUrl: demoLink.trim() || undefined,
          }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error ?? 'Update failed');
        router.push('/dashboard/agents');
        router.refresh();
        return;
      }

      const res = await fetch('/api/agents', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          description,
          category: category || 'Productivity',
          slug,
          tags: tagsList,
          apiDocsUrl: apiEndpoint.trim() || undefined,
          websiteUrl: demoLink.trim() || undefined,
          status: 'published',
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? 'Submit failed');
      router.push('/dashboard/agents');
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={submit} className="max-w-xl space-y-5">
      {error && (
        <div className="rounded-lg border border-red-500/50 bg-red-500/10 px-4 py-2 text-sm text-red-300">
          {error}
        </div>
      )}

      <div>
        <label htmlFor="agent-name" className="block text-sm font-medium text-slate-300 mb-1">
          Name
        </label>
        <input
          id="agent-name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="w-full rounded-lg bg-slate-800 border border-slate-600 px-3 py-2 text-slate-100 placeholder-slate-500 focus:border-indigo-500 focus:outline-none"
          placeholder="My AI Agent"
          required
        />
      </div>

      <div>
        <label htmlFor="agent-description" className="block text-sm font-medium text-slate-300 mb-1">
          Description
        </label>
        <textarea
          id="agent-description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          className="w-full rounded-lg bg-slate-800 border border-slate-600 px-3 py-2 text-slate-100 placeholder-slate-500 focus:border-indigo-500 focus:outline-none resize-y min-h-[100px]"
          placeholder="What does your agent do?"
          rows={4}
          required
        />
      </div>

      <div>
        <label htmlFor="agent-category" className="block text-sm font-medium text-slate-300 mb-1">
          Category
        </label>
        <select
          id="agent-category"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="w-full rounded-lg bg-slate-800 border border-slate-600 px-3 py-2 text-slate-100 focus:border-indigo-500 focus:outline-none"
          required
        >
          <option value="">Select category</option>
          {categories.map((category) => (
            <option key={category} value={category}>
              {category}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label htmlFor="agent-api" className="block text-sm font-medium text-slate-300 mb-1">
          API endpoint
        </label>
        <input
          id="agent-api"
          type="url"
          value={apiEndpoint}
          onChange={(e) => setApiEndpoint(e.target.value)}
          className="w-full rounded-lg bg-slate-800 border border-slate-600 px-3 py-2 text-slate-100 placeholder-slate-500 focus:border-indigo-500 focus:outline-none"
          placeholder="https://api.example.com/v1/agent"
        />
      </div>

      <div>
        <label htmlFor="agent-demo" className="block text-sm font-medium text-slate-300 mb-1">
          Demo link
        </label>
        <input
          id="agent-demo"
          type="url"
          value={demoLink}
          onChange={(e) => setDemoLink(e.target.value)}
          className="w-full rounded-lg bg-slate-800 border border-slate-600 px-3 py-2 text-slate-100 placeholder-slate-500 focus:border-indigo-500 focus:outline-none"
          placeholder="https://demo.example.com"
        />
      </div>

      <div>
        <label htmlFor="agent-tags" className="block text-sm font-medium text-slate-300 mb-1">
          Tags (comma-separated)
        </label>
        <input
          id="agent-tags"
          value={tags}
          onChange={(e) => setTags(e.target.value)}
          className="w-full rounded-lg bg-slate-800 border border-slate-600 px-3 py-2 text-slate-100 placeholder-slate-500 focus:border-indigo-500 focus:outline-none"
          placeholder="AI, automation, API"
        />
      </div>

      <div className="flex gap-3 pt-2">
        <button
          type="submit"
          disabled={loading}
          className="px-4 py-2 rounded-lg bg-indigo-600 text-white font-medium hover:bg-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {loading ? 'Saving...' : agentId ? 'Update agent' : 'Submit agent'}
        </button>
        <button
          type="button"
          onClick={() => router.back()}
          className="px-4 py-2 rounded-lg border border-slate-600 text-slate-300 hover:bg-slate-800"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}
