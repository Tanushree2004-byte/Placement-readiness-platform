import { NextRequest, NextResponse } from 'next/server';
import getDb from '@/lib/db';

export async function GET(req: NextRequest) {
  try {
    const db = getDb();
    const { searchParams } = new URL(req.url);
    const category = searchParams.get('category');
    const isPremium = searchParams.get('isPremium');
    const search = searchParams.get('search');
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '20');
    const offset = (page - 1) * limit;

    let query = 'SELECT * FROM courses WHERE 1=1';
    const params: any[] = [];

    if (category) {
      query += ' AND category = ?';
      params.push(category);
    }

    if (isPremium !== null && isPremium !== undefined && isPremium !== '') {
      query += ' AND isPremium = ?';
      params.push(isPremium === 'true' ? 1 : 0);
    }

    if (search) {
      query += ' AND (title LIKE ? OR description LIKE ? OR instructor LIKE ? OR category LIKE ? OR subcategory LIKE ?)';
      const searchTerm = `%${search}%`;
      params.push(searchTerm, searchTerm, searchTerm, searchTerm, searchTerm);
    }

    const countQuery = query.replace('SELECT *', 'SELECT COUNT(*) as total');
    const total = (db.prepare(countQuery).get(...params) as any).total;

    query += ' ORDER BY rating DESC, studentsEnrolled DESC LIMIT ? OFFSET ?';
    params.push(limit, offset);

    const courses = db.prepare(query).all(...params);

    // Get categories with counts
    const categories = db.prepare(
      'SELECT category, COUNT(*) as count FROM courses GROUP BY category ORDER BY count DESC'
    ).all();

    return NextResponse.json({
      courses,
      total,
      page,
      totalPages: Math.ceil(total / limit),
      categories,
    });
  } catch (error: unknown) {
    console.error('Courses error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
