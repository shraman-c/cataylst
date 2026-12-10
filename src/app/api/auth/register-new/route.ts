import { NextRequest, NextResponse } from 'next/server';
import bcrypt from 'bcrypt';
import { insert, query } from '@/server/sqlite';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      username,
      password,
      name,
      userType,
      role,
      department,
      studentId,
      teacherId,
      electives,
      credits,
      programId,
      currentSemester,
      subjects,
      designation,
      availability,
    } = body;

    const resolvedRole = userType || role || 'student';
    const resolvedUsername = String(
      username || (resolvedRole === 'student' ? studentId : resolvedRole === 'teacher' ? teacherId : '') || ''
    ).trim();

    if (!resolvedUsername || !password) {
      return NextResponse.json({ error: 'Username/ID and password are required' }, { status: 400 });
    }

    const existingUser = await query(
      'SELECT custom_id FROM users WHERE username = ? OR custom_id = ? LIMIT 1',
      [resolvedUsername, resolvedUsername]
    );

    if (existingUser.length > 0) {
      return NextResponse.json({ error: 'Username or ID already taken' }, { status: 409 });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const customId =
      resolvedRole === 'student' && studentId
        ? studentId
        : resolvedRole === 'teacher' && teacherId
          ? teacherId
          : `user_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;

    if (resolvedRole === 'student' && studentId) {
      const existingStudent = await query(
        'SELECT custom_id FROM students WHERE custom_id = ? OR student_id = ? LIMIT 1',
        [customId, studentId]
      );
      if (existingStudent.length === 0) {
        await insert('students', {
          custom_id: customId,
          name: name || resolvedUsername,
          student_id: studentId,
          program_id: programId || 'BTCSE',
          current_semester: Number(currentSemester) || 1,
          electives: Array.isArray(electives) ? electives : [],
          credits: Number(credits) || 0,
          enrolled_courses: [],
          department: department || 'CSE',
        });
      }
    } else if (resolvedRole === 'teacher' && teacherId) {
      const existingTeacher = await query(
        'SELECT custom_id FROM teachers WHERE custom_id = ? OR teacher_id = ? LIMIT 1',
        [customId, teacherId]
      );
      if (existingTeacher.length === 0) {
        await insert('teachers', {
          custom_id: customId,
          name: name || resolvedUsername,
          teacher_id: teacherId,
          subjects: Array.isArray(subjects) ? subjects : [],
          availability: availability || {},
          department: department || 'CSE',
          designation: designation || 'Assistant Professor',
          departmental_role: 'Teacher',
          departmental_permissions: {
            canManageStudents: false,
            canManageCourses: false,
            canManageLabs: false,
            canViewReports: false,
            canManageSchedule: false,
          },
          is_active: true,
        });
      }
    }

    const createdUser = await insert('users', {
      custom_id: customId,
      username: resolvedUsername,
      password: hashedPassword,
      name: name || resolvedUsername,
      role: ['admin', 'teacher', 'student'].includes(resolvedRole) ? resolvedRole : 'student',
    });

    return NextResponse.json(
      {
        success: true,
        user: {
          id: createdUser?.custom_id || customId,
          username: resolvedUsername,
          name: name || resolvedUsername,
          role: resolvedRole,
        },
      },
      { status: 201 }
    );
  } catch (err: any) {
    console.error('Signup Error:', err);
    return NextResponse.json({ error: err.message || 'Signup failed' }, { status: 500 });
  }
}
