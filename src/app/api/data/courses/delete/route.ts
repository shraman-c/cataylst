import { NextRequest, NextResponse } from 'next/server';
import { deleteOne, findByCustomId, query } from '@/server/sqlite';

export async function DELETE(req: NextRequest) {
  try {
    const body = await req.json();
    const { courseId } = body;

    if (!courseId || typeof courseId !== 'string') {
      return NextResponse.json({ error: 'courseId is required' }, { status: 400 });
    }

    const existingCourse = await findByCustomId('courses', courseId);
    if (!existingCourse) {
      return NextResponse.json({ error: 'Course not found', courseId }, { status: 404 });
    }

    const timetableEntries = await query('SELECT id FROM timetables WHERE course_id = ?', [courseId]);
    if (timetableEntries.length > 0) {
      return NextResponse.json(
        {
          error: 'Cannot delete course',
          reason: 'Course is used in timetable entries',
          dependencies: timetableEntries.length,
        },
        { status: 409 }
      );
    }

    const deleted = await deleteOne('courses', courseId);
    if (!deleted) {
      return NextResponse.json({ error: 'Failed to delete course', details: 'No rows affected' }, { status: 500 });
    }

    return NextResponse.json({
      success: true,
      message: `Course "${existingCourse.name}" deleted successfully`,
      deletedCourseId: courseId,
    });
  } catch (error: any) {
    console.error('Course delete error:', error);
    return NextResponse.json({ error: 'Internal server error', details: error.message }, { status: 500 });
  }
}
