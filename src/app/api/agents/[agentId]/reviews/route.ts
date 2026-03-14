import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import { getReviews, addReview } from '@/lib/firebase/firestore';

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ agentId: string }> }
) {
  try {
    const { agentId } = await params;
    const reviews = await getReviews(agentId);
    return NextResponse.json({ data: reviews });
  } catch (e) {
    console.error(e);
    return NextResponse.json(
      { error: 'Failed to fetch reviews', code: 'FETCH_ERROR' },
      { status: 500 }
    );
  }
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ agentId: string }> }
) {
  try {
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { agentId } = await params;
    const body = await request.json();
    const { rating, title, body: reviewBody } = body;
    if (typeof rating !== 'number' || rating < 1 || rating > 5) {
      return NextResponse.json(
        { error: 'Rating must be 1-5' },
        { status: 400 }
      );
    }

    // For now we don't fetch the user's name from Clerk; use a generic label.
    const userName = 'User';

    // Firestore does not allow undefined field values, so sanitize title/body.
    const safeTitle =
      typeof title === 'string' && title.trim().length > 0 ? title.trim() : 'Review';
    const safeBody = typeof reviewBody === 'string' ? reviewBody : '';

    await addReview(agentId, userId, userName, {
      rating,
      title: safeTitle,
      body: safeBody,
    });
    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error(e);
    return NextResponse.json(
      { error: 'Failed to add review', code: 'CREATE_ERROR' },
      { status: 500 }
    );
  }
}

