import { NextRequest, NextResponse } from 'next/server';
import getDb from '@/lib/db';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const q = searchParams.get('q');

    if (!q || q.length < 2) {
      return NextResponse.json({ results: [] });
    }

    const db = getDb();
    const searchTerm = `%${q}%`;

    const results = db.prepare(`
      SELECT id, title, category, subcategory, instructor, isPremium, thumbnail, rating, level
      FROM courses
      WHERE title LIKE ? OR description LIKE ? OR instructor LIKE ? OR category LIKE ? OR subcategory LIKE ?
      ORDER BY rating DESC
      LIMIT 10
    `).all(searchTerm, searchTerm, searchTerm, searchTerm, searchTerm);

    return NextResponse.json({ results });
  } catch (error: unknown) {
    console.error('Search error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
