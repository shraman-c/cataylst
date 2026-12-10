import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { findByCustomId, update } from '@/server/sqlite';

const UpdateSectionSchema = z.object({
  id: z.string(),
  name: z.string().optional(),
  programId: z.string().optional(),
  semester: z.number().optional(),
  capacity: z.number().optional(),
  currentEnrollment: z.number().optional(),
  roomPreference: z.string().optional(),
  isActive: z.boolean().optional(),
  academicYear: z.string().optional(),
});

export async function PUT(request: NextRequest) {
  try {
    const body = await request.json();
    const validatedData = UpdateSectionSchema.parse(body);
    const { id, ...updateFields } = validatedData;

    const existing = await findByCustomId('sections', id);
    if (!existing) {
      return NextResponse.json({ error: 'Section not found' }, { status: 404 });
    }

    const dbUpdates: Record<string, unknown> = {};
    if (updateFields.name !== undefined) dbUpdates.section_name = updateFields.name;
    if (updateFields.programId !== undefined) dbUpdates.program_id = updateFields.programId;
    if (updateFields.semester !== undefined) dbUpdates.semester = updateFields.semester;
    if (updateFields.capacity !== undefined) dbUpdates.max_students = updateFields.capacity;
    if (updateFields.currentEnrollment !== undefined) dbUpdates.current_enrollment = updateFields.currentEnrollment;
    if (updateFields.roomPreference !== undefined) dbUpdates.room_preference = updateFields.roomPreference;
    if (updateFields.isActive !== undefined) dbUpdates.is_active = updateFields.isActive;
    if (updateFields.academicYear !== undefined) dbUpdates.academic_year = updateFields.academicYear;

    await update('sections', id, dbUpdates);

    return NextResponse.json({ message: 'Section updated successfully' });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: 'Validation failed', details: error.errors }, { status: 400 });
    }
    console.error('[API] Section update error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
