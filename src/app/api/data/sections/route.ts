import { NextRequest, NextResponse } from 'next/server';
import { deleteOne, getAll, insertMany, update } from '@/server/sqlite';
import { SectionSchema } from '@/lib/data-schemas';
import { z } from 'zod';

function transformSectionFromDB(section: any) {
  return {
    id: section.custom_id,
    name: section.section_name,
    programId: section.program_id,
    semester: section.semester,
    capacity: section.max_students,
    currentEnrollment: section.current_enrollment || 0,
    isActive: Boolean(section.is_active ?? 1),
    roomPreference: section.room_preference || undefined,
    academicYear: section.academic_year || '2024-25',
  };
}

export async function GET() {
  try {
    const dbSections = await getAll('sections');
    return NextResponse.json(dbSections.map(transformSectionFromDB));
  } catch (error) {
    console.error('[API] Sections fetch error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const rawInputs = Array.isArray(body?.data) ? body.data : Array.isArray(body) ? body : [body];

    const sections = rawInputs.map((section: any) =>
      SectionSchema.parse({
        ...section,
        semester: Number(section.semester),
        capacity: Number(section.capacity),
        currentEnrollment: Number(section.currentEnrollment) || 0,
      })
    );

    const dbSections = sections.map((section: z.infer<typeof SectionSchema>) => ({
      custom_id: section.id,
      section_name: section.name,
      program_id: section.programId,
      semester: section.semester,
      max_students: section.capacity,
      current_enrollment: section.currentEnrollment,
      is_active: section.isActive,
      room_preference: section.roomPreference || null,
      academic_year: section.academicYear,
    }));

    await insertMany('sections', dbSections);

    return NextResponse.json({ message: 'Section(s) created successfully', count: dbSections.length });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: 'Validation failed', details: error.errors }, { status: 400 });
    }
    console.error('[API] Section creation error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function PUT(request: NextRequest) {
  try {
    const body = await request.json();
    const { searchParams } = new URL(request.url);
    const sectionId = searchParams.get('sectionId');

    if (!sectionId) {
      return NextResponse.json({ error: 'Section ID is required' }, { status: 400 });
    }

    const validatedData = SectionSchema.parse(body);

    const dbData = {
      custom_id: validatedData.id,
      section_name: validatedData.name,
      program_id: validatedData.programId,
      semester: validatedData.semester,
      max_students: validatedData.capacity,
      current_enrollment: validatedData.currentEnrollment,
      is_active: validatedData.isActive,
      room_preference: validatedData.roomPreference || null,
      academic_year: validatedData.academicYear,
    };

    const updatedSection = await update('sections', sectionId, dbData);
    if (!updatedSection) {
      return NextResponse.json({ error: 'Section not found' }, { status: 404 });
    }

    return NextResponse.json({
      message: 'Section updated successfully',
      section: transformSectionFromDB(updatedSection),
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: 'Validation failed', details: error.errors }, { status: 400 });
    }
    console.error('[API] Section update error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const sectionId = searchParams.get('sectionId');

    if (!sectionId) {
      return NextResponse.json({ error: 'Section ID is required' }, { status: 400 });
    }

    const deleted = await deleteOne('sections', sectionId);
    if (!deleted) {
      return NextResponse.json({ error: 'Section not found' }, { status: 404 });
    }

    return NextResponse.json({ message: 'Section deleted successfully' });
  } catch (error) {
    console.error('[API] Section deletion error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
