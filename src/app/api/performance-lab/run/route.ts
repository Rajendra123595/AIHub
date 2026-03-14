import { NextRequest, NextResponse } from 'next/server';
import Groq from 'groq-sdk';
import { getAgentById } from '@/lib/firebase/firestore';

const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY || '',
});

export async function POST(request: NextRequest) {
  try {
    const { agentIds, prompt } = (await request.json()) as {
      agentIds?: string[];
      prompt?: string;
    };

    if (!Array.isArray(agentIds) || agentIds.length === 0 || !prompt?.trim()) {
      return NextResponse.json(
        { error: 'agentIds and prompt are required.' },
        { status: 400 }
      );
    }

    const uniqueIds = Array.from(new Set(agentIds)).slice(0, 8);
    const agents = await Promise.all(uniqueIds.map((id) => getAgentById(id)));
    const valid = agents
      .map((a, idx) => ({ agent: a, id: uniqueIds[idx] }))
      .filter((x) => x.agent != null) as { agent: NonNullable<Awaited<ReturnType<typeof getAgentById>>>; id: string }[];

    if (valid.length === 0) {
      return NextResponse.json(
        { error: 'No valid agents found for the given IDs.' },
        { status: 404 }
      );
    }

    const results = await Promise.all(
      valid.map(async ({ agent, id }) => {
        const system = `You are the AI agent "${agent.name}" in category "${agent.category}". 
Your style and capabilities are described as: ${agent.description || 'no description provided'}.
Respond directly to the user challenge.`;

        const start = Date.now();
        let content = '';

        if (!process.env.GROQ_API_KEY) {
          // Fallback without Groq: echo a simple response
          content = `(${agent.name}) would respond to the challenge: ${prompt}`;
        } else {
          try {
            const completion = await groq.chat.completions.create({
              model: 'llama-3.3-70b-versatile',
              messages: [
                { role: 'system', content: system },
                { role: 'user', content: prompt },
              ],
              temperature: 0.7,
            });
            content = completion.choices?.[0]?.message?.content?.trim() || '';
          } catch (err) {
            console.error('[performance-lab/run] Groq error for agent', id, err);
            content =
              `(${agent.name}) encountered an error generating a response. ` +
              `Fallback: ${agent.description || 'no description available'}.`;
          }
        }

        const end = Date.now();
        const timeMs = end - start;
        const rawLength = content.length;

        // simple heuristics for creativity / relevance
        const words = content.split(/\s+/).filter(Boolean);
        const uniqueWords = new Set(words.map((w) => w.toLowerCase())).size;
        const diversity = words.length ? uniqueWords / words.length : 0;

        const promptWords = prompt
          .toLowerCase()
          .split(/\s+/)
          .filter((w) => w.length > 3);
        const responseWords = new Set(
          words.map((w) => w.toLowerCase()).filter((w) => w.length > 3)
        );
        const overlapCount = promptWords.filter((w) => responseWords.has(w)).length;
        const relevanceRaw = promptWords.length
          ? overlapCount / promptWords.length
          : 0;

        const creativity = Math.max(0, Math.min(1, diversity));
        const relevance = Math.max(0, Math.min(1, relevanceRaw + 0.2)); // slight bias

        // normalize length and time across runs later on client; here keep raw
        return {
          agentId: id,
          name: agent.name,
          category: agent.category,
          response: content,
          metrics: {
            rawLength,
            rawTimeMs: timeMs,
            length: 0, // to be normalized on client if needed
            time: 0,
            creativity,
            relevance,
          },
        };
      })
    );

    // normalize length and time 0-1
    const maxLen = Math.max(...results.map((r) => r.metrics.rawLength), 1);
    const maxTime = Math.max(...results.map((r) => r.metrics.rawTimeMs), 1);
    const normalized = results.map((r) => ({
      ...r,
      metrics: {
        ...r.metrics,
        length: r.metrics.rawLength / maxLen,
        time: r.metrics.rawTimeMs / maxTime,
      },
    }));

    return NextResponse.json({ results: normalized });
  } catch (e) {
    console.error('[performance-lab/run] error', e);
    return NextResponse.json(
      { error: 'Performance lab run failed.' },
      { status: 500 }
    );
  }
}

