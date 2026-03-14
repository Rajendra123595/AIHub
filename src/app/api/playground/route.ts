import { NextRequest, NextResponse } from 'next/server';
import Groq from 'groq-sdk';
import { getAgents } from '@/lib/firebase/firestore';
import type { Agent } from '@/types/agent';

export type PlaygroundStep = { agentId: string; label?: string; order: number };
export type PlaygroundStepWithAgent = PlaygroundStep & { name: string; category: string; description?: string };

const GROQ_MODEL = 'llama-3.3-70b-versatile';
const MAX_RETRIES = 2;
const RETRY_DELAY_MS = 2500;

const FALLBACK_LABELS = ['Content generation', 'Image generation', 'Video editing'];

function parseJsonFromText(text: string): Record<string, unknown> {
  const cleaned = text.replace(/```json?\s*/gi, '').replace(/```\s*/g, '').trim();
  try {
    return JSON.parse(cleaned) as Record<string, unknown>;
  } catch {
    return {};
  }
}

function isRateLimitError(e: unknown): boolean {
  const err = e as { status?: number; message?: string };
  return err?.status === 429 || (typeof err?.message === 'string' && err.message.includes('429'));
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function buildFallbackSteps(agents: Agent[]): PlaygroundStepWithAgent[] {
  const take = Math.min(3, agents.length);
  if (take === 0) return [];
  return agents.slice(0, take).map((agent, index) => ({
    agentId: agent.id,
    label: FALLBACK_LABELS[index] ?? `Step ${index + 1}`,
    order: index + 1,
    name: agent.name,
    category: agent.category,
    description: agent.description,
  }));
}

export async function POST(request: NextRequest) {
  try {
    const { goal } = (await request.json()) as { goal: string };
    if (!goal?.trim()) {
      return NextResponse.json({ error: 'Goal is required' }, { status: 400 });
    }

    if (!process.env.GROQ_API_KEY) {
      return NextResponse.json({
        steps: [],
        message: 'AI suggestions are currently unavailable.',
      });
    }

    const groq = new Groq({
      apiKey: process.env.GROQ_API_KEY,
    });

    let agents: Agent[] = [];
    try {
      const result = await getAgents({ status: 'published', limit: 80 });
      agents = result?.data ?? [];
    } catch (firebaseError) {
      console.error('[playground] Firebase getAgents failed:', firebaseError);
      return NextResponse.json({
        steps: [],
        message: 'Could not load agents. Check Firebase configuration and server console for details.',
      });
    }

    if (!agents.length) {
      return NextResponse.json({
        steps: [],
        message: 'No published agents available for the playground.',
      });
    }

    const summaries = agents.map(
      (a) => `id: ${a.id}, name: ${a.name}, description: ${a.description}, category: ${a.category}`
    );
    const userPrompt = `User goal: "${goal}"\n\nAvailable agents:\n${summaries.join('\n')}\n\nReturn only valid JSON with this exact shape: { "steps": [ { "agentId": "<id from the list>", "label": "<short step label>" } ] }. Use only agent IDs from the list. Suggest 3 to 6 steps.`;

    let text: string | null = null;
    for (let attempt = 0; attempt <= MAX_RETRIES; attempt++) {
      try {
        const completion = await groq.chat.completions.create({
          model: GROQ_MODEL,
          messages: [
            {
              role: 'system',
              content:
                'You are an AI workflow planner that suggests useful AI tool pipelines. Given a user goal and a list of available AI agents (id, name, description, category), suggest a sequence of 3 to 6 agents that form a workflow. Return only valid JSON: { "steps": [ { "agentId": "<id>", "label": "<short step label>" } ] }. Use only agent IDs from the provided list.',
            },
            {
              role: 'user',
              content: userPrompt,
            },
          ],
          temperature: 0.4,
        });
        text = completion.choices?.[0]?.message?.content?.trim() ?? null;
        if (text) break;
      } catch (e) {
        if (attempt < MAX_RETRIES && isRateLimitError(e)) {
          await sleep(RETRY_DELAY_MS);
          continue;
        }
        console.error('[playground] Groq API failed:', e);
        const fallbackSteps = buildFallbackSteps(agents);
        return NextResponse.json({
          steps: fallbackSteps,
          message:
            fallbackSteps.length > 0
              ? 'Using a default pipeline. AI suggestions were temporarily unavailable.'
              : 'AI suggestions are currently unavailable.',
        });
      }
    }

    if (!text) {
      const fallbackSteps = buildFallbackSteps(agents);
      return NextResponse.json({
        steps: fallbackSteps,
        message:
          fallbackSteps.length > 0
            ? 'Using a default pipeline. AI suggestions were temporarily unavailable.'
            : 'AI suggestions are currently unavailable.',
      });
    }

    const parsed = parseJsonFromText(text) as { steps?: Array<{ agentId?: string; label?: string }> };
    const rawSteps = Array.isArray(parsed.steps) ? parsed.steps : [];
    const agentMap = new Map<string, Agent>(agents.map((a) => [a.id, a]));

    const steps: PlaygroundStepWithAgent[] = [];
    rawSteps.forEach((s, index) => {
      const id = s?.agentId && agentMap.has(s.agentId) ? s.agentId : null;
      if (!id) return;
      const agent = agentMap.get(id)!;
      steps.push({
        agentId: id,
        label: typeof s.label === 'string' ? s.label : undefined,
        order: index + 1,
        name: agent.name,
        category: agent.category,
        description: agent.description,
      });
    });

    if (steps.length === 0) {
      const fallbackSteps = buildFallbackSteps(agents);
      return NextResponse.json({
        steps: fallbackSteps,
        message:
          fallbackSteps.length > 0
            ? 'Using a default pipeline. No matching workflow was generated for this goal.'
            : 'AI suggestions are currently unavailable.',
      });
    }

    return NextResponse.json({ steps });
  } catch (e) {
    console.error('[playground] Unexpected error:', e);
    return NextResponse.json({
      steps: [],
      message: 'Playground failed. Check server console for the error.',
    });
  }
}
