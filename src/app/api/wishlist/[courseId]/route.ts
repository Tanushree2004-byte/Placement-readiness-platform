import { NextRequest, NextResponse } from 'next/server';
import getDb from '@/lib/db';
import { getAuthUser } from '@/lib/auth';

export async function DELETE(req: NextRequest, { params }: { params: { courseId: string } }) {
  try {
    const authUser = await getAuthUser();
    if (!authUser) {
      return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });
    }

    const db = getDb();
    db.prepare('DELETE FROM wishlist WHERE userId = ? AND courseId = ?').run(authUser.userId, params.courseId);

    return NextResponse.json({ message: 'Removed from wishlist' });
  } catch (error: unknown) {
    console.error('Wishlist remove error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
