import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import { getAgents, getAgentsByCreator, createAgent, getAgentById } from '@/lib/firebase/firestore';
import type { AgentCreateInput } from '@/types/agent';

function emptyAgentsResponse() {
  return NextResponse.json({
    data: [],
    nextCursor: null,
    hasMore: false,
  });
}

function toMillis(t: unknown): number | unknown {
  if (t && typeof t === 'object' && 'toMillis' in t) return (t as { toMillis: () => number }).toMillis();
  return t;
}

export async function GET(request: NextRequest) {
  try {
    if (!process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID) {
      console.warn('[GET /api/agents] Firebase not configured. Set NEXT_PUBLIC_FIREBASE_* in .env.local.');
      return emptyAgentsResponse();
    }

    const { searchParams } = new URL(request.url);
    const idsParam = searchParams.get('ids');
    const creatorMe = searchParams.get('creator') === 'me';

    if (idsParam) {
      const ids = idsParam.split(',').map((s) => s.trim()).filter(Boolean).slice(0, 50);
      const agents = await Promise.all(ids.map((id) => getAgentById(id)));
      const data = agents
        .filter((a): a is NonNullable<typeof a> => a != null && a.status === 'published')
        .map((a) => ({
          ...a,
          createdAt: toMillis(a.createdAt),
          updatedAt: toMillis(a.updatedAt),
        }));
      return NextResponse.json({ data, nextCursor: null, hasMore: false });
    }

    if (creatorMe) {
      const { userId } = await auth();
      if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
      const data = await getAgentsByCreator(userId, 50);
      const serialized = data.map((a) => ({
        ...a,
        createdAt: toMillis(a.createdAt),
        updatedAt: toMillis(a.updatedAt),
      }));
      return NextResponse.json({ data: serialized, nextCursor: null, hasMore: false });
    }

    const category = searchParams.get('category') ?? undefined;
    const limitParam = searchParams.get('limit');
    const limit = limitParam ? Math.min(Number(limitParam), 50) : 20;

    // Explore / list: only published agents
    const { data, nextCursor } = await getAgents({
      category,
      limit,
      status: 'published',
    });

    const serialized = data.map((a) => ({
      ...a,
      createdAt: toMillis(a.createdAt),
      updatedAt: toMillis(a.updatedAt),
    }));

    return NextResponse.json({
      data: serialized,
      nextCursor: nextCursor?.id ?? null,
      hasMore: !!nextCursor,
    });
  } catch (e) {
    const err = e as Error;
    console.error('[GET /api/agents]', err.message, err);
    if (err.message?.includes('index')) {
      console.error('[GET /api/agents] Deploy indexes: firebase deploy --only firestore:indexes');
    }
    return emptyAgentsResponse();
  }
}

export async function POST(request: NextRequest) {
  try {
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = (await request.json()) as AgentCreateInput & {
      creatorName?: string;
    };
    const creatorName = body.creatorName ?? 'Developer';
    const slug =
      body.slug ||
      body.name.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '');

    const id = await createAgent(userId, creatorName, {
      ...body,
      slug,
    });

    return NextResponse.json({ id });
  } catch (e) {
    console.error(e);
    return NextResponse.json(
      { error: 'Failed to create agent', code: 'CREATE_ERROR' },
      { status: 500 }
    );
  }
}
