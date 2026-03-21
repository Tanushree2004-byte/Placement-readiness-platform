import { NextRequest, NextResponse } from 'next/server';
import getDb from '@/lib/db';
import { getAuthUser } from '@/lib/auth';

export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const db = getDb();
    const course = db.prepare('SELECT * FROM courses WHERE id = ?').get(params.id) as any;

    if (!course) {
      return NextResponse.json({ error: 'Course not found' }, { status: 404 });
    }

    // Get sections and lessons
    const sections = db.prepare(
      'SELECT * FROM sections WHERE courseId = ? ORDER BY orderIndex'
    ).all(params.id);

    const sectionsWithLessons = sections.map((section: any) => {
      const lessons = db.prepare(
        'SELECT * FROM lessons WHERE sectionId = ? ORDER BY orderIndex'
      ).all(section.id);
      return { ...section, lessons };
    });

    // Check if user is enrolled
    let isEnrolled = false;
    let isWishlisted = false;
    let userProgress: any[] = [];

    const authUser = await getAuthUser();
    if (authUser) {
      const enrollment = db.prepare(
        'SELECT id FROM enrollments WHERE userId = ? AND courseId = ?'
      ).get(authUser.userId, params.id);
      isEnrolled = !!enrollment;

      const wishlistItem = db.prepare(
        'SELECT id FROM wishlist WHERE userId = ? AND courseId = ?'
      ).get(authUser.userId, params.id);
      isWishlisted = !!wishlistItem;

      userProgress = db.prepare(
        'SELECT lessonId, completed FROM progress WHERE userId = ? AND courseId = ?'
      ).all(authUser.userId, params.id) as any[];
    }

    // Parse whatYouLearn
    let whatYouLearn = [];
    try {
      whatYouLearn = JSON.parse(course.whatYouLearn || '[]');
    } catch {
      whatYouLearn = [];
    }

    return NextResponse.json({
      course: { ...course, whatYouLearn },
      sections: sectionsWithLessons,
      isEnrolled,
      isWishlisted,
      userProgress,
    });
  } catch (error: unknown) {
    console.error('Course detail error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
