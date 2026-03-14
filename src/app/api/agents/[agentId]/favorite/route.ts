import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import { toggleFavorite } from '@/lib/firebase/firestore';

export async function POST(
  _request: NextRequest,
  { params }: { params: Promise<{ agentId: string }> }
) {
  try {
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { agentId } = await params;
    const added = await toggleFavorite(userId, agentId);
    return NextResponse.json({ favorited: added });
  } catch (e) {
    console.error(e);
    return NextResponse.json(
      { error: 'Failed to toggle favorite', code: 'FAVORITE_ERROR' },
      { status: 500 }
    );
  }
}
