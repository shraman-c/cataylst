import { NextRequest, NextResponse } from 'next/server';
import { findByCustomId, parseJsonField, update } from '@/server/sqlite';

export async function PUT(req: NextRequest) {
  try {
    const body = await req.json();
    const { studentId, updates } = body;

    if (!studentId || !updates || typeof updates !== 'object') {
      return NextResponse.json({ error: 'studentId and updates object are required' }, { status: 400 });
    }

    const existingStudent = await findByCustomId('students', studentId);
    if (!existingStudent) {
      return NextResponse.json({ error: 'Student not found' }, { status: 404 });
    }

    const dbUpdates: Record<string, unknown> = {};
    if (updates.name !== undefined) dbUpdates.name = updates.name;
    if (updates.studentId !== undefined) dbUpdates.student_id = updates.studentId;
    if (updates.programId !== undefined) dbUpdates.program_id = updates.programId;
    if (updates.currentSemester !== undefined) dbUpdates.current_semester = Number(updates.currentSemester);
    if (updates.sectionId !== undefined) dbUpdates.section_id = updates.sectionId;
    if (updates.electives !== undefined) dbUpdates.electives = updates.electives;
    if (updates.credits !== undefined) dbUpdates.credits = Number(updates.credits);
    if (updates.enrolledCourses !== undefined) dbUpdates.enrolled_courses = updates.enrolledCourses;
    if (updates.department !== undefined) dbUpdates.department = updates.department;

    const updatedStudent = await update('students', studentId, dbUpdates);
    if (!updatedStudent) {
      return NextResponse.json({ error: 'Failed to update student' }, { status: 500 });
    }

    return NextResponse.json({
      success: true,
      message: 'Student updated successfully',
      student: {
        id: updatedStudent.custom_id,
        name: updatedStudent.name,
        studentId: updatedStudent.student_id,
        programId: updatedStudent.program_id,
        currentSemester: updatedStudent.current_semester,
        sectionId: updatedStudent.section_id || undefined,
        electives: parseJsonField<string[]>(updatedStudent.electives, []),
        credits: Number(updatedStudent.credits) || 0,
        enrolledCourses: parseJsonField<string[]>(updatedStudent.enrolled_courses, []),
        department: updatedStudent.department || 'CSE',
      },
    });
  } catch (error: any) {
    console.error('Student update error:', error);
    return NextResponse.json({ error: 'Internal server error', details: error.message }, { status: 500 });
  }
}
