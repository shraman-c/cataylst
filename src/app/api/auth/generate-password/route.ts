import { NextRequest, NextResponse } from 'next/server';
import bcrypt from 'bcrypt';
import { z } from 'zod';
import { getAll, query, update } from '@/server/sqlite';

const GeneratePasswordSchema = z.object({
  userId: z.string(),
  userType: z.enum(['student', 'teacher', 'admin']),
  newPassword: z.string().optional(),
});

const UserLookupSchema = z.object({
  searchTerm: z.string(),
  userType: z.enum(['student', 'teacher', 'admin', 'all']),
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const validation = GeneratePasswordSchema.safeParse(body);
    if (!validation.success) {
      return NextResponse.json(
        { error: 'Invalid password generation data', details: validation.error.errors },
        { status: 400 }
      );
    }

    const { userId, userType, newPassword } = validation.data;
    const generatedPassword = newPassword || generateRandomPassword();

    const rows = await query(
      'SELECT * FROM users WHERE role = ? AND (custom_id = ? OR username = ? OR email = ?) LIMIT 1',
      [userType, userId, userId, userId]
    );
    const account = rows[0];

    if (!account) {
      return NextResponse.json({ error: 'User account not found' }, { status: 404 });
    }

    const hashedPassword = await bcrypt.hash(generatedPassword, 10);
    await update('users', account.custom_id, { password: hashedPassword });

    return NextResponse.json({
      success: true,
      userId,
      userType,
      newPassword: generatedPassword,
      message: 'Password generated successfully',
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error('Failed to generate password:', error);
    return NextResponse.json({ error: 'Failed to generate password' }, { status: 500 });
  }
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const searchTerm = searchParams.get('search') || '';
    const userType = searchParams.get('type') || 'all';

    const validation = UserLookupSchema.safeParse({ searchTerm, userType });
    if (!validation.success) {
      return NextResponse.json(
        { error: 'Invalid search parameters', details: validation.error.errors },
        { status: 400 }
      );
    }

    const users = await getAll('users');
    let filteredUsers = users.map((entry) => ({
      id: entry.custom_id || entry.username || '',
      name: entry.name || '',
      type: entry.role || 'student',
      email: entry.email || entry.username || '',
      department: '',
    }));

    if (userType !== 'all') {
      filteredUsers = filteredUsers.filter((user) => user.type === userType);
    }

    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      filteredUsers = filteredUsers.filter(
        (user) =>
          user.name.toLowerCase().includes(term) ||
          user.id.toLowerCase().includes(term) ||
          user.email.toLowerCase().includes(term)
      );
    }

    return NextResponse.json(filteredUsers);
  } catch (error) {
    console.error('Failed to search users:', error);
    return NextResponse.json({ error: 'Failed to search users' }, { status: 500 });
  }
}

function generateRandomPassword(): string {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789@#$%^&*';
  const length = 12;
  let password = '';
  password += 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'[Math.floor(Math.random() * 26)];
  password += 'abcdefghijklmnopqrstuvwxyz'[Math.floor(Math.random() * 26)];
  password += '0123456789'[Math.floor(Math.random() * 10)];
  password += '@#$%^&*'[Math.floor(Math.random() * 7)];

  for (let i = 4; i < length; i++) {
    password += chars[Math.floor(Math.random() * chars.length)];
  }

  return password.split('').sort(() => Math.random() - 0.5).join('');
}
