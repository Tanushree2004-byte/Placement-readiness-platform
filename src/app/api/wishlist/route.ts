import { NextRequest, NextResponse } from 'next/server';
import { v4 as uuidv4 } from 'uuid';
import getDb from '@/lib/db';
import { getAuthUser } from '@/lib/auth';

export async function GET() {
  try {
    const authUser = await getAuthUser();
    if (!authUser) {
      return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });
    }

    const db = getDb();
    const wishlist = db.prepare(`
      SELECT w.*, c.title, c.thumbnail, c.category, c.instructor, c.price, c.isPremium, c.rating, c.level, c.shortDescription
      FROM wishlist w
      JOIN courses c ON w.courseId = c.id
      WHERE w.userId = ?
      ORDER BY w.addedAt DESC
    `).all(authUser.userId);

    return NextResponse.json({ wishlist });
  } catch (error: unknown) {
    console.error('Wishlist error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const authUser = await getAuthUser();
    if (!authUser) {
      return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });
    }

    const { courseId } = await req.json();
    const db = getDb();

    const existing = db.prepare(
      'SELECT id FROM wishlist WHERE userId = ? AND courseId = ?'
    ).get(authUser.userId, courseId);

    if (existing) {
      return NextResponse.json({ error: 'Already in wishlist' }, { status: 409 });
    }

    db.prepare(
      'INSERT INTO wishlist (id, userId, courseId) VALUES (?, ?, ?)'
    ).run(uuidv4(), authUser.userId, courseId);

    return NextResponse.json({ message: 'Added to wishlist' });
  } catch (error: unknown) {
    console.error('Wishlist add error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
