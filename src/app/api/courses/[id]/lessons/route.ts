import { NextRequest, NextResponse } from 'next/server';
import getDb from '@/lib/db';
import { getAuthUser } from '@/lib/auth';

export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const authUser = await getAuthUser();
    if (!authUser) {
      return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });
    }

    const db = getDb();

    // Check enrollment
    const enrollment = db.prepare(
      'SELECT id FROM enrollments WHERE userId = ? AND courseId = ?'
    ).get(authUser.userId, params.id);

    if (!enrollment) {
      return NextResponse.json({ error: 'Not enrolled in this course' }, { status: 403 });
    }

    const course = db.prepare('SELECT * FROM courses WHERE id = ?').get(params.id) as any;

    const sections = db.prepare(
      'SELECT * FROM sections WHERE courseId = ? ORDER BY orderIndex'
    ).all(params.id);

    const sectionsWithLessons = sections.map((section: any) => {
      const lessons = db.prepare(
        'SELECT * FROM lessons WHERE sectionId = ? ORDER BY orderIndex'
      ).all(section.id);

      const lessonsWithProgress = lessons.map((lesson: any) => {
        const progress = db.prepare(
          'SELECT completed FROM progress WHERE userId = ? AND lessonId = ?'
        ).get(authUser.userId, lesson.id) as any;
        return { ...lesson, completed: progress?.completed === 1 };
      });

      return { ...section, lessons: lessonsWithProgress };
    });

    // Get overall progress
    const totalLessons = db.prepare(
      'SELECT COUNT(*) as count FROM lessons WHERE courseId = ?'
    ).get(params.id) as any;
    const completedLessons = db.prepare(
      'SELECT COUNT(*) as count FROM progress WHERE userId = ? AND courseId = ? AND completed = 1'
    ).get(authUser.userId, params.id) as any;

    const progressPercentage = totalLessons.count > 0
      ? Math.round((completedLessons.count / totalLessons.count) * 100)
      : 0;

    // Get last watched lesson
    const lastWatched = db.prepare(
      'SELECT lessonId FROM progress WHERE userId = ? AND courseId = ? ORDER BY watchedAt DESC LIMIT 1'
    ).get(authUser.userId, params.id) as any;

    return NextResponse.json({
      course,
      sections: sectionsWithLessons,
      progress: {
        completed: completedLessons.count,
        total: totalLessons.count,
        percentage: progressPercentage,
      },
      lastWatchedLessonId: lastWatched?.lessonId || null,
    });
  } catch (error: unknown) {
    console.error('Lessons error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
