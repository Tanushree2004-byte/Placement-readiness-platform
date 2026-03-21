import { NextResponse } from 'next/server';
import getDb from '@/lib/db';
import { getAuthUser } from '@/lib/auth';

export async function GET() {
  try {
    const authUser = await getAuthUser();
    if (!authUser) {
      return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });
    }

    const db = getDb();
    const certificates = db.prepare(`
      SELECT cert.*, c.title as courseTitle, c.category, c.instructor, u.fullName
      FROM certificates cert
      JOIN courses c ON cert.courseId = c.id
      JOIN users u ON cert.userId = u.id
      WHERE cert.userId = ?
      ORDER BY cert.issuedAt DESC
    `).all(authUser.userId);

    return NextResponse.json({ certificates });
  } catch (error: unknown) {
    console.error('Certificates error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
