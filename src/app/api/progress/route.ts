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

    const enrollments = db.prepare(`
      SELECT e.*, c.title, c.thumbnail, c.category, c.totalLessons, c.instructor
      FROM enrollments e
      JOIN courses c ON e.courseId = c.id
      WHERE e.userId = ?
      ORDER BY e.enrolledAt DESC
    `).all(authUser.userId) as any[];

    const coursesProgress = enrollments.map((enrollment: any) => {
      const completed = db.prepare(
        'SELECT COUNT(*) as count FROM progress WHERE userId = ? AND courseId = ? AND completed = 1'
      ).get(authUser.userId, enrollment.courseId) as any;

      const lastWatched = db.prepare(
        'SELECT l.title, p.watchedAt FROM progress p JOIN lessons l ON p.lessonId = l.id WHERE p.userId = ? AND p.courseId = ? ORDER BY p.watchedAt DESC LIMIT 1'
      ).get(authUser.userId, enrollment.courseId) as any;

      return {
        ...enrollment,
        completedLessons: completed.count,
        progressPercentage: enrollment.totalLessons > 0
          ? Math.round((completed.count / enrollment.totalLessons) * 100)
          : 0,
        lastWatched: lastWatched || null,
      };
    });

    return NextResponse.json({ courses: coursesProgress });
  } catch (error: unknown) {
    console.error('Progress error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
