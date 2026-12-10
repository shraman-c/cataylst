import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { deleteOne, findByCustomId, query } from '@/server/sqlite';

const DeleteSectionSchema = z.object({
  sectionId: z.string(),
});

export async function DELETE(request: NextRequest) {
  try {
    const body = await request.json();
    const { sectionId } = DeleteSectionSchema.parse(body);

    const existingSection = await findByCustomId('sections', sectionId);
    if (!existingSection) {
      return NextResponse.json({ error: 'Section not found', sectionId }, { status: 404 });
    }

    const students = await query('SELECT id FROM students WHERE section_id = ?', [sectionId]);
    if (students.length > 0) {
      return NextResponse.json(
        {
          error: 'Cannot delete section',
          reason: 'Section has students assigned to it',
          dependencies: students.length,
        },
        { status: 409 }
      );
    }

    const deleted = await deleteOne('sections', sectionId);
    if (!deleted) {
      return NextResponse.json({ error: 'Failed to delete section' }, { status: 500 });
    }

    return NextResponse.json({
      success: true,
      message: 'Section deleted successfully',
      deletedSectionId: sectionId,
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: 'Validation failed', details: error.errors }, { status: 400 });
    }
    console.error('[API] Section deletion error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
