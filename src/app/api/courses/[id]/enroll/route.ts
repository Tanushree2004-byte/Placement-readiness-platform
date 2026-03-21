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
    const course = db.prepare('SELECT * FROM courses WHERE id = ?').get(params.id) as any;

    if (!course) {
      return NextResponse.json({ error: 'Course not found' }, { status: 404 });
    }

    const existing = db.prepare(
      'SELECT id FROM enrollments WHERE userId = ? AND courseId = ?'
    ).get(authUser.userId, params.id);

    if (existing) {
      return NextResponse.json({ error: 'Already enrolled' }, { status: 409 });
    }

    db.prepare(
      'INSERT INTO enrollments (id, userId, courseId) VALUES (?, ?, ?)'
    ).run(uuidv4(), authUser.userId, params.id);

    // Update students enrolled count
    db.prepare(
      'UPDATE courses SET studentsEnrolled = studentsEnrolled + 1 WHERE id = ?'
    ).run(params.id);

    // Log activity
    db.prepare(
      'INSERT INTO activity_log (id, userId, action, details) VALUES (?, ?, ?, ?)'
    ).run(uuidv4(), authUser.userId, 'enrollment', `Enrolled in ${course.title}`);

    // Create notification
    db.prepare(
      'INSERT INTO notifications (id, userId, message, type) VALUES (?, ?, ?, ?)'
    ).run(uuidv4(), authUser.userId, `You've enrolled in "${course.title}". Start learning now!`, 'enrollment');

    return NextResponse.json({ message: 'Enrolled successfully' });
  } catch (error: unknown) {
    console.error('Enroll error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
