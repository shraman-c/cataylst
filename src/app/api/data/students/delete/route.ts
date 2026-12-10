import { NextRequest, NextResponse } from 'next/server';
import { deleteOne, findByCustomId } from '@/server/sqlite';

export async function DELETE(req: NextRequest) {
  try {
    const body = await req.json();
    const { studentId } = body;

    if (!studentId || typeof studentId !== 'string') {
      return NextResponse.json({ error: 'studentId is required' }, { status: 400 });
    }

    const studentToDelete = await findByCustomId('students', studentId);
    if (!studentToDelete) {
      return NextResponse.json({ error: 'Student not found' }, { status: 404 });
    }

    const deleted = await deleteOne('students', studentId);
    if (!deleted) {
      return NextResponse.json({ error: 'Failed to delete student' }, { status: 500 });
    }

    return NextResponse.json({
      success: true,
      message: `Student "${studentToDelete.name}" deleted successfully`,
    });
  } catch (error: any) {
    console.error('Student delete error:', error);
    return NextResponse.json({ error: 'Internal server error', details: error.message }, { status: 500 });
  }
}
