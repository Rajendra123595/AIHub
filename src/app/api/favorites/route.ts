import { NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import { getFavoritesByUser } from '@/lib/firebase/firestore';

export async function GET() {
  try {
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    const agentIds = await getFavoritesByUser(userId);
    return NextResponse.json({ agentIds });
  } catch (e) {
    const err = e as Error;
    console.error('[GET /api/favorites]', err.message, err);
    return NextResponse.json({ agentIds: [] });
  }
}
