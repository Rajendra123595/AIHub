import { NextRequest, NextResponse } from 'next/server';
import Groq from 'groq-sdk';
import { getAgentById } from '@/lib/firebase/firestore';

const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY || '',
});

export async function POST(request: NextRequest) {
  try {
    const { aId, bId } = (await request.json()) as { aId?: string; bId?: string };
    if (!aId || !bId || aId === bId) {
      return NextResponse.json(
        { error: 'Two different agent IDs are required.' },
        { status: 400 }
      );
    }

    // Firestore errors should still surface as 500s
    const [a, b] = await Promise.all([getAgentById(aId), getAgentById(bId)]);
    if (!a || !b) {
      return NextResponse.json(
        { error: 'One or both agents not found.' },
        { status: 404 }
      );
    }

    const fallbackText = `Comparison between ${a.name} and ${b.name}

${a.name}:
• ${a.description}

${b.name}:
• ${b.description}

Both tools can be useful depending on the task.`;

    // If Groq API key is missing, return fallback immediately (200)
    if (!process.env.GROQ_API_KEY) {
      return NextResponse.json({
        comparison: fallbackText,
      });
    }

    let comparisonText = fallbackText;

    try {
      const prompt = `Compare these two AI tools:

Tool A: ${a.name}
Description: ${a.description}

Tool B: ${b.name}
Description: ${b.description}

Explain:
1. Strengths
2. Best Use Cases
3. Key Differences

Keep the explanation concise and readable.`;

      const completion = await groq.chat.completions.create({
        model: 'llama-3.3-70b-versatile',
        messages: [
          {
            role: 'system',
            content:
              'You are an expert AI tool comparison assistant. You speak clearly and concisely for developers evaluating tools.',
          },
          {
            role: 'user',
            content: prompt,
          },
        ],
        temperature: 0.4,
      });

      const content = completion.choices?.[0]?.message?.content ?? '';
      if (typeof content === 'string' && content.trim().length > 0) {
        comparisonText = content.trim();
      }
    } catch (err) {
      console.error('[tool-playground/compare] Groq comparison failed', err);
      // comparisonText stays as fallbackText
    }

    return NextResponse.json({
      comparison: comparisonText,
    });
  } catch (e) {
    // Only hard failures from Firestore / validation reach here
    console.error('[tool-playground/compare] error', e);
    return NextResponse.json(
      { error: 'Failed to load agents for comparison.' },
      { status: 500 }
    );
  }
}

