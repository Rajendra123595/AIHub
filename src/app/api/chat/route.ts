import { NextRequest, NextResponse } from 'next/server';
import Groq from 'groq-sdk';
import { CHAT_SYSTEM_PROMPT, CHAT_WITH_AGENTS_PROMPT } from '@/lib/gemini/prompts';
import { getAgents } from '@/lib/firebase/firestore';

const SUGGESTED_PREFIX = 'SUGGESTED_AGENT_IDS:';

const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY || '',
});

function parseSuggestedIds(text: string): { message: string; ids: string[] } {
  const idx = text.lastIndexOf(SUGGESTED_PREFIX);
  if (idx === -1) return { message: text.trim(), ids: [] };
  const after = text.slice(idx + SUGGESTED_PREFIX.length).trim();
  const message = text.slice(0, idx).trim();
  const ids = after.split(/[,，\s]+/).map((s) => s.trim()).filter(Boolean);
  return { message, ids };
}

export async function POST(request: NextRequest) {
  try {
    const { messages } = (await request.json()) as {
      messages: Array<{ role: 'user' | 'model'; content: string }>;
    };
    if (!messages?.length) {
      return NextResponse.json(
        { error: 'Messages are required' },
        { status: 400 }
      );
    }

    let agents: { id: string; name: string; description: string; category: string; logoUrl?: string }[] = [];
    try {
      const { data } = await getAgents({ status: 'published', limit: 50 });
      agents = data.map((a) => ({
        id: a.id,
        name: a.name || '',
        description: (a.description || '').slice(0, 120),
        category: a.category || '',
        logoUrl: a.logoUrl,
      }));
    } catch {
      agents = [];
    }

    const systemPrompt =
      agents.length > 0
        ? CHAT_WITH_AGENTS_PROMPT +
          agents.map((a) => `${a.id} | ${a.name} | ${a.description}`).join('\n')
        : CHAT_SYSTEM_PROMPT;

    const last = messages[messages.length - 1];
    const groqMessages = [
      { role: 'system' as const, content: systemPrompt },
      ...messages.slice(0, -1).map((m) =>
        m.role === 'user'
          ? { role: 'user' as const, content: m.content }
          : { role: 'assistant' as const, content: m.content }
      ),
      { role: 'user' as const, content: last.content },
    ];

    const completion = await groq.chat.completions.create({
      model: 'llama-3.3-70b-versatile',
      messages: groqMessages,
      temperature: 0.4,
    });

    const text = completion.choices?.[0]?.message?.content ?? '';
    const { message, ids } = parseSuggestedIds(text || '');

    const suggestedAgents = ids
      .slice(0, 5)
      .map((id) => agents.find((a) => a.id === id))
      .filter(Boolean) as { id: string; name: string; description: string; category: string; logoUrl?: string }[];

    return NextResponse.json({
      message:
        text ||
        'The assistant could not generate a reply. Try rephrasing your message.',
      suggestedAgents,
    });
  } catch (e) {
    const err = e as Error & { status?: number; statusText?: string };
    const msg = err.message || '';
    console.error('[POST /api/chat]', msg, e);

    return NextResponse.json({
      message:
        'Something went wrong while talking to the assistant. Check the server logs for details, then try again.',
      suggestedAgents: [],
    });
  }
}
