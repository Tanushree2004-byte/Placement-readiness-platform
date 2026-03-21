import { NextRequest, NextResponse } from 'next/server';
import { v4 as uuidv4 } from 'uuid';
import getDb from '@/lib/db';
import { getAuthUser } from '@/lib/auth';

export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const authUser = await getAuthUser();
    if (!authUser) {
      return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });
    }

    const db = getDb();
    const lesson = db.prepare('SELECT * FROM lessons WHERE id = ?').get(params.id) as any;

    if (!lesson) {
      return NextResponse.json({ error: 'Lesson not found' }, { status: 404 });
    }

    const existing = db.prepare(
      'SELECT id FROM progress WHERE userId = ? AND lessonId = ?'
    ).get(authUser.userId, params.id) as any;

    if (existing) {
      db.prepare(
        'UPDATE progress SET completed = 1, watchedAt = datetime(\'now\') WHERE id = ?'
      ).run(existing.id);
    } else {
      db.prepare(
        'INSERT INTO progress (id, userId, lessonId, courseId, completed) VALUES (?, ?, ?, ?, 1)'
      ).run(uuidv4(), authUser.userId, params.id, lesson.courseId);
    }

    // Log activity
    db.prepare(
      'INSERT INTO activity_log (id, userId, action, details) VALUES (?, ?, ?, ?)'
    ).run(uuidv4(), authUser.userId, 'lesson_complete', `Completed: ${lesson.title}`);

    // Check if course is complete
    const totalLessons = db.prepare(
      'SELECT COUNT(*) as count FROM lessons WHERE courseId = ?'
    ).get(lesson.courseId) as any;
    const completedLessons = db.prepare(
      'SELECT COUNT(*) as count FROM progress WHERE userId = ? AND courseId = ? AND completed = 1'
    ).get(authUser.userId, lesson.courseId) as any;

    if (completedLessons.count === totalLessons.count && totalLessons.count > 0) {
      // Issue certificate
      const existingCert = db.prepare(
        'SELECT id FROM certificates WHERE userId = ? AND courseId = ?'
      ).get(authUser.userId, lesson.courseId);

      if (!existingCert) {
        const course = db.prepare('SELECT title FROM courses WHERE id = ?').get(lesson.courseId) as any;
        db.prepare(
          'INSERT INTO certificates (id, userId, courseId) VALUES (?, ?, ?)'
        ).run(uuidv4(), authUser.userId, lesson.courseId);

        db.prepare(
          'INSERT INTO notifications (id, userId, message, type) VALUES (?, ?, ?, ?)'
        ).run(uuidv4(), authUser.userId, `Congratulations! You completed "${course.title}" and earned a certificate!`, 'certificate');
      }
    }

    return NextResponse.json({
      message: 'Progress updated',
      completed: completedLessons.count,
      total: totalLessons.count,
      percentage: Math.round((completedLessons.count / totalLessons.count) * 100),
    });
  } catch (error: unknown) {
    console.error('Progress error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
