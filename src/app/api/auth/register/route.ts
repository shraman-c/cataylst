import { NextRequest, NextResponse } from 'next/server';
import bcrypt from 'bcrypt';
import { getAll, insert, query } from '@/server/sqlite';

export async function POST(req: NextRequest) {
  try {
    let body: any;
    try {
      body = await req.json();
    } catch {
      return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 });
    }

    const { userId, password, role } = body;

    if (!userId || !password || !role) {
      return NextResponse.json({ error: 'All fields are required' }, { status: 400 });
    }

    if (String(password).length < 6) {
      return NextResponse.json({ error: 'Password must be at least 6 characters' }, { status: 400 });
    }

    let username: string;
    let name: string;
    let profileId: string;

    if (role === 'student') {
      const students = await query(
        'SELECT * FROM students WHERE custom_id = ? OR student_id = ? LIMIT 1',
        [userId, userId]
      );
      const selectedStudent = students[0];
      if (!selectedStudent) {
        return NextResponse.json({ error: 'Selected student not found' }, { status: 404 });
      }
      username = selectedStudent.student_id || selectedStudent.custom_id;
      name = selectedStudent.name;
      profileId = selectedStudent.custom_id;
    } else if (role === 'teacher') {
      const teachers = await query(
        'SELECT * FROM teachers WHERE custom_id = ? OR teacher_id = ? LIMIT 1',
        [userId, userId]
      );
      const selectedTeacher = teachers[0];
      if (!selectedTeacher) {
        return NextResponse.json({ error: 'Selected teacher not found' }, { status: 404 });
      }
      username = selectedTeacher.teacher_id || selectedTeacher.custom_id;
      name = selectedTeacher.name;
      profileId = selectedTeacher.custom_id;
    } else {
      username = String(userId).trim();
      name = 'Admin';
      profileId = username;
    }

    const existing = await query(
      'SELECT custom_id FROM users WHERE custom_id = ? OR username = ? LIMIT 1',
      [profileId, username]
    );
    if (existing.length > 0) {
      return NextResponse.json({ error: 'User account already exists for this ID' }, { status: 409 });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    await insert('users', {
      custom_id: profileId,
      username,
      password: hashedPassword,
      name,
      role,
    });

    return NextResponse.json({ success: true, userId: profileId }, { status: 201 });
  } catch (err: any) {
    console.error('Registration Error:', err);
    return NextResponse.json({ error: err.message || 'An error occurred during registration.' }, { status: 500 });
  }
}

export async function GET() {
  try {
    const [students, teachers, users] = await Promise.all([
      getAll('students'),
      getAll('teachers'),
      getAll('users'),
    ]);

    const userKeys = new Set<string>(
      users.flatMap((u) => [u.custom_id, u.username].filter(Boolean).map(String))
    );

    const availableStudents = students
      .filter((s) => !userKeys.has(s.custom_id) && !userKeys.has(s.student_id))
      .map((s) => ({
        id: s.custom_id,
        name: s.name,
        studentId: s.student_id,
      }));

    const availableTeachers = teachers
      .filter((t) => !userKeys.has(t.custom_id) && !userKeys.has(t.teacher_id))
      .map((t) => ({
        id: t.custom_id,
        name: t.name,
        teacherId: t.teacher_id,
      }));

    return NextResponse.json({ students: availableStudents, teachers: availableTeachers });
  } catch (err: any) {
    console.error('Failed to get available users:', err);
    return NextResponse.json({ error: 'Failed to fetch available users' }, { status: 500 });
  }
}
