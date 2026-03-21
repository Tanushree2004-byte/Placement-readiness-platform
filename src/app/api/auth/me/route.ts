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
    const user = db.prepare('SELECT id, fullName, email, gender, phone, avatar, createdAt FROM users WHERE id = ?').get(authUser.userId) as any;

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    // Get enrollment stats
    const enrolled = db.prepare('SELECT COUNT(*) as count FROM enrollments WHERE userId = ?').get(authUser.userId) as any;
    const completedCourses = db.prepare(`
      SELECT COUNT(DISTINCT e.courseId) as count FROM enrollments e
      JOIN courses c ON e.courseId = c.id
      WHERE e.userId = ? AND (
        SELECT COUNT(*) FROM progress p WHERE p.courseId = c.id AND p.userId = ? AND p.completed = 1
      ) = c.totalLessons AND c.totalLessons > 0
    `).get(authUser.userId, authUser.userId) as any;
    const lessonsCompleted = db.prepare('SELECT COUNT(*) as count FROM progress WHERE userId = ? AND completed = 1').get(authUser.userId) as any;
    const totalSpent = db.prepare(`
      SELECT COALESCE(SUM(c.price), 0) as total FROM enrollments e
      JOIN courses c ON e.courseId = c.id WHERE e.userId = ?
    `).get(authUser.userId) as any;

    // Get recent activity
    const activity = db.prepare(
      'SELECT * FROM activity_log WHERE userId = ? ORDER BY createdAt DESC LIMIT 10'
    ).all(authUser.userId);

    // Get notifications
    const notifications = db.prepare(
      'SELECT * FROM notifications WHERE userId = ? ORDER BY createdAt DESC LIMIT 20'
    ).all(authUser.userId);
    const unreadCount = db.prepare(
      'SELECT COUNT(*) as count FROM notifications WHERE userId = ? AND isRead = 0'
    ).get(authUser.userId) as any;

    return NextResponse.json({
      user,
      stats: {
        enrolledCourses: enrolled.count,
        completedCourses: completedCourses.count,
        lessonsCompleted: lessonsCompleted.count,
        totalSpent: totalSpent.total,
      },
      activity,
      notifications,
      unreadNotifications: unreadCount.count,
    });
  } catch (error: unknown) {
    console.error('Auth me error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
