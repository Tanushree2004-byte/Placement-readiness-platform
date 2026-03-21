import { NextRequest, NextResponse } from 'next/server';
import { v4 as uuidv4 } from 'uuid';
import getDb from '@/lib/db';
import { hashPassword, generateToken, generateRefreshToken } from '@/lib/auth';

export async function POST(req: NextRequest) {
  try {
    const { fullName, email, gender, phone, password, confirmPassword } = await req.json();

    if (!fullName || !email || !password || !confirmPassword) {
      return NextResponse.json({ error: 'All fields are required' }, { status: 400 });
    }

    if (password !== confirmPassword) {
      return NextResponse.json({ error: 'Passwords do not match' }, { status: 400 });
    }

    if (password.length < 6) {
      return NextResponse.json({ error: 'Password must be at least 6 characters' }, { status: 400 });
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return NextResponse.json({ error: 'Invalid email address' }, { status: 400 });
    }

    const db = getDb();

    const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(email);
    if (existing) {
      return NextResponse.json({ error: 'Email already registered' }, { status: 409 });
    }

    const userId = uuidv4();
    const passwordHash = hashPassword(password);

    db.prepare(
      'INSERT INTO users (id, fullName, email, gender, phone, passwordHash) VALUES (?, ?, ?, ?, ?, ?)'
    ).run(userId, fullName, email, gender || '', phone || '', passwordHash);

    // Log activity
    db.prepare(
      'INSERT INTO activity_log (id, userId, action, details) VALUES (?, ?, ?, ?)'
    ).run(uuidv4(), userId, 'signup', 'Account created successfully');

    // Create welcome notification
    db.prepare(
      'INSERT INTO notifications (id, userId, message, type) VALUES (?, ?, ?, ?)'
    ).run(uuidv4(), userId, 'Welcome to EDUBLOOM! Start exploring courses.', 'welcome');

    const token = generateToken({ userId, email });
    const refreshToken = generateRefreshToken({ userId, email });

    const response = NextResponse.json({
      message: 'Account created successfully',
      user: { id: userId, fullName, email, gender, phone },
    });

    response.cookies.set('token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 7 * 24 * 60 * 60,
      path: '/',
    });

    response.cookies.set('refreshToken', refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 30 * 24 * 60 * 60,
      path: '/',
    });

    return response;
  } catch (error: unknown) {
    console.error('Signup error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
