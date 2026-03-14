import { SearchBar } from '@/components/search/SearchBar';
import { SearchResults } from '@/components/search/SearchResults';

export default function SearchPage() {
  return (
    <main className="container mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold mb-6">AI-Powered Search</h1>
        <p className="text-slate-400 mb-6">
          Describe what you need in natural language. Gemini infers relevant categories (coding, writing, image, productivity), filters Firestore agents, and returns matching results.
        </p>
        <SearchBar className="mb-8" />
        <SearchResults />
      </main>
  );
}
