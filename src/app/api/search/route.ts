import { NextRequest, NextResponse } from 'next/server';
import { genAI, SEARCH_MODEL } from '@/lib/gemini/client';
import { getAgents, getAgentsByCategories } from '@/lib/firebase/firestore';
import {
  SEARCH_SYSTEM_PROMPT,
  CATEGORY_EXTRACT_PROMPT,
  SEARCH_CATEGORIES,
} from '@/lib/gemini/prompts';
import type { Agent } from '@/types/agent';

const VALID_CATEGORIES = new Set(SEARCH_CATEGORIES);

const NO_RESULTS_SUGGESTION =
  'Try searching for coding, writing, image, video, voice, productivity, research, design, marketing, or startup tools.';

function parseJsonFromText(text: string): Record<string, unknown> {
  const cleaned = text.replace(/```json?\s*/gi, '').replace(/```\s*/g, '').trim();
  try {
    return JSON.parse(cleaned) as Record<string, unknown>;
  } catch {
    return {};
  }
}

/** Ask Gemini which categories are relevant to the query */
async function extractCategories(
  model: { generateContent: (prompt: string) => Promise<{ response: { text: () => string } }> },
  userQuery: string
): Promise<string[]> {
  const prompt = `${CATEGORY_EXTRACT_PROMPT}\n\nUser query: "${userQuery}"`;
  const result = await model.generateContent(prompt);
  const text = result.response.text();
  const parsed = parseJsonFromText(text);
  const raw = parsed.categories;
  if (!Array.isArray(raw)) return [];
  return raw
    .filter((c): c is string => typeof c === 'string')
    .map((c) => c.toLowerCase().trim())
    .filter((c) => VALID_CATEGORIES.has(c as (typeof SEARCH_CATEGORIES)[number]));
}

/** Fuzzy keyword match: query appears in name, description, or any tag */
function fuzzyKeywordMatch(agent: Agent, query: string): boolean {
  const q = query.toLowerCase().trim();
  if (!q) return false;
  const name = (agent.name ?? '').toLowerCase();
  const desc = (agent.description ?? '').toLowerCase();
  const tags = Array.isArray(agent.tags) ? agent.tags : [];
  const tagStr = tags.map((t) => String(t).toLowerCase()).join(' ');
  return name.includes(q) || desc.includes(q) || tagStr.includes(q);
}

/** Dedupe agents by id, keeping order (first occurrence wins) */
function dedupeAgents(agents: Agent[]): Agent[] {
  const seen = new Set<string>();
  return agents.filter((a) => {
    if (seen.has(a.id)) return false;
    seen.add(a.id);
    return true;
  });
}

export async function POST(request: NextRequest) {
  try {
    const { query: userQuery } = (await request.json()) as { query: string };
    if (!userQuery?.trim()) {
      return NextResponse.json(
        { error: 'Query is required' },
        { status: 400 }
      );
    }

    if (!genAI) {
      return NextResponse.json({
        agentIds: [],
        snippets: {},
        suggestedCategories: [],
        results: [],
        suggestion: NO_RESULTS_SUGGESTION,
        error: 'Search not configured. Add GEMINI_API_KEY to .env.local to enable AI search.',
        code: 'NO_GEMINI',
      });
    }

    const model = genAI.getGenerativeModel({ model: SEARCH_MODEL });

    // 1) Gemini infers relevant categories (normalized to lowercase)
    const suggestedCategories = await extractCategories(model, userQuery);

    // 2) Query Firestore: where("category", "in", categories)
    let categoryAgents: Agent[] = [];
    if (suggestedCategories.length > 0) {
      categoryAgents = await getAgentsByCategories(suggestedCategories, 80);
    }

    // 3) If no results, fallback to fuzzy keyword search on name, description, tags
    let keywordAgents: Agent[] = [];
    if (categoryAgents.length === 0) {
      const { data: allPublished } = await getAgents({ status: 'published', limit: 200 });
      keywordAgents = allPublished.filter((agent) => fuzzyKeywordMatch(agent, userQuery));
    }

    // 4) Combined: AI category results first, then keyword results; dedupe
    const agents = dedupeAgents([...categoryAgents, ...keywordAgents]);

    if (agents.length === 0) {
      return NextResponse.json({
        agentIds: [],
        snippets: {},
        suggestedCategories,
        results: [],
        suggestion: NO_RESULTS_SUGGESTION,
      });
    }

    // 5) Send combined agents to Gemini for relevance and snippets
    const summaries = agents.map(
      (a) =>
        `id: ${a.id}, name: ${a.name}, description: ${a.description}, category: ${a.category}`
    );
    const prompt = `${SEARCH_SYSTEM_PROMPT}\n\nUser query: "${userQuery}"\n\nAgents:\n${summaries.join('\n')}`;
    const result = await model.generateContent(prompt);
    const text = result.response.text();
    const parsed = parseJsonFromText(text) as {
      agentIds?: string[];
      snippets?: Record<string, string>;
    };

    const agentIds = (parsed.agentIds ?? []).filter((id) =>
      agents.some((a) => a.id === id)
    );
    const snippets = parsed.snippets ?? {};
    const agentMap = new Map(agents.map((a) => [a.id, a]));
    const results = agentIds.map((id) => {
      const a = agentMap.get(id);
      return a
        ? { id: a.id, name: a.name, category: a.category, snippet: snippets[id] ?? '' }
        : null;
    }).filter(Boolean) as { id: string; name: string; category: string; snippet: string }[];

    return NextResponse.json({
      agentIds,
      snippets,
      suggestedCategories,
      results,
    });
  } catch (e) {
    console.error(e);
    return NextResponse.json(
      { error: 'Search failed', code: 'SEARCH_ERROR' },
      { status: 500 }
    );
  }
}
