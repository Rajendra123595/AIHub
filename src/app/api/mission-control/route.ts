import { NextRequest, NextResponse } from 'next/server';
import Groq from 'groq-sdk';

export type MissionStep = {
  step: string;
  agent: string;
  tool: string;
  purpose: string;
  reason?: string;
};

export type MissionWorkflow = {
  steps: MissionStep[];
  estimated_cost: string;
  time_saved: string;
  risks?: string[];
};

const GROQ_MODEL = 'llama-3.3-70b-versatile';

const FALLBACK_WORKFLOW: MissionWorkflow = {
  steps: [
    { step: 'Script writing', agent: 'Content Agent', tool: 'ChatGPT', purpose: 'Write video script and outlines', reason: 'Foundation for consistent content.' },
    { step: 'Thumbnail generation', agent: 'Design Agent', tool: 'Midjourney', purpose: 'Create eye-catching thumbnails', reason: 'High CTR for YouTube.' },
    { step: 'Video creation', agent: 'Video Agent', tool: 'Runway', purpose: 'Produce and edit video', reason: 'AI-powered editing saves time.' },
    { step: 'Voice narration', agent: 'Voice Agent', tool: 'ElevenLabs', purpose: 'Generate voiceover', reason: 'Professional voice without a studio.' },
  ],
  estimated_cost: '$15/month',
  time_saved: '6 hours/week',
  risks: ['Video editing may become a bottleneck. Suggestion: Use automated editing tools or templates.'],
};

function parseWorkflowFromText(text: string): MissionWorkflow | null {
  const cleaned = text.replace(/```json?\s*/gi, '').replace(/```\s*/g, '').trim();
  try {
    const parsed = JSON.parse(cleaned) as {
      steps?: (MissionStep & { reason?: string })[];
      estimated_cost?: string;
      time_saved?: string;
      risks?: string[];
    };
    const steps = Array.isArray(parsed.steps)
      ? parsed.steps.filter(
          (s) =>
            s && typeof s.step === 'string' && typeof s.agent === 'string' && typeof s.tool === 'string'
        )
      : [];
    if (steps.length === 0) return null;
    const risks = Array.isArray(parsed.risks)
      ? parsed.risks.filter((r) => typeof r === 'string').slice(0, 5)
      : undefined;
    return {
      steps: steps.map((s) => ({
        step: s.step,
        agent: s.agent,
        tool: s.tool,
        purpose: s.purpose || '',
        reason: typeof s.reason === 'string' ? s.reason : undefined,
      })),
      estimated_cost: typeof parsed.estimated_cost === 'string' ? parsed.estimated_cost : FALLBACK_WORKFLOW.estimated_cost,
      time_saved: typeof parsed.time_saved === 'string' ? parsed.time_saved : FALLBACK_WORKFLOW.time_saved,
      risks: risks?.length ? risks : undefined,
    };
  } catch {
    return null;
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as { problem?: string };
    const problem = typeof body.problem === 'string' ? body.problem.trim() : '';
    if (!problem) {
      return NextResponse.json({ error: 'Problem is required' }, { status: 400 });
    }

    if (!process.env.GROQ_API_KEY) {
      return NextResponse.json({
        workflow: FALLBACK_WORKFLOW,
        message: 'AI suggestions unavailable. Showing default workflow.',
      });
    }

    const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

    const systemPrompt = `You are an AI system architect. Break the user's problem into logical steps using AI agents or tools.

Return JSON only, no markdown, in this exact format:
{
  "steps": [
    {
      "step": "Short step name",
      "agent": "Agent name",
      "tool": "Tool or product name",
      "purpose": "Brief purpose",
      "reason": "Why this agent was selected (one short sentence)"
    }
  ],
  "estimated_cost": "$X/month or one-time",
  "time_saved": "X hours/week or similar",
  "risks": [
    "Risk description. Suggestion: mitigation or tip."
  ]
}
Use 3 to 8 steps. Include 0 to 3 risks with optional "Suggestion:" in the same string. Be specific with real or plausible AI tools (e.g. ChatGPT, Perplexity, Midjourney, Runway, ElevenLabs).`;

    const userPrompt = `User problem: "${problem}"`;

    try {
      const completion = await groq.chat.completions.create({
        model: GROQ_MODEL,
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt },
        ],
        temperature: 0.4,
      });

      const text = completion.choices?.[0]?.message?.content?.trim();
      const workflow = text ? parseWorkflowFromText(text) : null;

      if (workflow) {
        return NextResponse.json({ workflow });
      }
    } catch (e) {
      console.error('[mission-control] Groq API failed:', e);
    }

    return NextResponse.json({
      workflow: FALLBACK_WORKFLOW,
      message: 'Using default workflow. AI was temporarily unavailable.',
    });
  } catch (e) {
    console.error('[mission-control] Unexpected error:', e);
    return NextResponse.json(
      { workflow: FALLBACK_WORKFLOW, message: 'Request failed. Showing default workflow.' },
      { status: 200 }
    );
  }
}
