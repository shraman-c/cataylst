import { NextRequest, NextResponse } from 'next/server';
import { deleteOne, findByCustomId, query } from '@/server/sqlite';

export async function DELETE(req: NextRequest) {
  try {
    const body = await req.json();
    const { teacherId } = body;

    if (!teacherId || typeof teacherId !== 'string') {
      return NextResponse.json({ error: 'teacherId is required' }, { status: 400 });
    }

    const existingTeacher = await findByCustomId('teachers', teacherId);
    if (!existingTeacher) {
      return NextResponse.json({ error: 'Teacher not found', teacherId }, { status: 404 });
    }

    const dependencies = await query('SELECT id FROM timetables WHERE teacher_id = ?', [teacherId]);
    if (dependencies.length > 0) {
      return NextResponse.json(
        {
          error: 'Cannot delete teacher',
          reason: 'Teacher is assigned to timetable entries',
          dependencies: dependencies.length,
        },
        { status: 409 }
      );
    }

    const deleted = await deleteOne('teachers', teacherId);
    if (!deleted) {
      return NextResponse.json({ error: 'Failed to delete teacher' }, { status: 500 });
    }

    return NextResponse.json({
      success: true,
      message: `Teacher "${existingTeacher.name}" deleted successfully`,
      deletedTeacherId: teacherId,
    });
  } catch (error: any) {
    console.error('Teacher delete error:', error);
    return NextResponse.json({ error: 'Internal server error', details: error.message }, { status: 500 });
  }
}
