import { NextRequest, NextResponse } from 'next/server';
import { v4 as uuidv4 } from 'uuid';
import getDb from '@/lib/db';
import { getAuthUser } from '@/lib/auth';

export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const db = getDb();
    const quizzes = db.prepare('SELECT * FROM quizzes WHERE lessonId = ?').all(params.id) as any[];

    const formatted = quizzes.map(q => ({
      ...q,
      options: JSON.parse(q.options),
    }));

    return NextResponse.json({ quizzes: formatted });
  } catch (error: unknown) {
    console.error('Quiz fetch error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const authUser = await getAuthUser();
    if (!authUser) {
      return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });
    }

    const { answers } = await req.json();
    // answers: [{ quizId, selectedAnswer }]

    const db = getDb();
    let correct = 0;
    let total = 0;
    const results: any[] = [];

    for (const answer of answers) {
      const quiz = db.prepare('SELECT * FROM quizzes WHERE id = ?').get(answer.quizId) as any;
      if (!quiz) continue;

      total++;
      const isCorrect = quiz.correctAnswer === answer.selectedAnswer;
      if (isCorrect) correct++;

      db.prepare(
        'INSERT INTO quiz_attempts (id, userId, quizId, selectedAnswer, isCorrect) VALUES (?, ?, ?, ?, ?)'
      ).run(uuidv4(), authUser.userId, answer.quizId, answer.selectedAnswer, isCorrect ? 1 : 0);

      results.push({
        quizId: quiz.id,
        question: quiz.question,
        options: JSON.parse(quiz.options),
        selectedAnswer: answer.selectedAnswer,
        correctAnswer: quiz.correctAnswer,
        isCorrect,
        explanation: quiz.explanation,
      });
    }

    // Log activity
    db.prepare(
      'INSERT INTO activity_log (id, userId, action, details) VALUES (?, ?, ?, ?)'
    ).run(uuidv4(), authUser.userId, 'quiz_attempt', `Score: ${correct}/${total}`);

    return NextResponse.json({
      score: correct,
      total,
      percentage: total > 0 ? Math.round((correct / total) * 100) : 0,
      results,
    });
  } catch (error: unknown) {
    console.error('Quiz submit error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
