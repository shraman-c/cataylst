import { NextRequest, NextResponse } from 'next/server';
import { ProgramSchema } from '@/lib/data-schemas';
import { deleteOne, findByCustomId, getAll, insertMany, update } from '@/server/sqlite';

function transformProgramsFromDB(dbPrograms: any[]) {
  return dbPrograms.map((program) => ({
    id: program.custom_id,
    name: program.name,
    code: program.code,
    totalSemesters: program.total_semesters || 8,
    description: program.description || '',
    isNEP: Boolean(program.is_nep),
  }));
}

async function getPrograms() {
  const data = await getAll('programs');
  return transformProgramsFromDB(data);
}

async function savePrograms(data: any[]) {
  if (data.length === 0) return;
  const dbData = data.map((program: any) => ({
    custom_id: program.id,
    name: program.name,
    code: program.code,
    total_semesters: program.totalSemesters,
    description: program.description || '',
    is_nep: Boolean(program.isNEP),
  }));
  await insertMany('programs', dbData);
}

export async function GET() {
  try {
    const data = await getPrograms();
    return NextResponse.json(data);
  } catch (error) {
    console.error('Error reading programs data:', error);
    return NextResponse.json({ error: 'Failed to read programs data' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    let body;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json({ error: 'Invalid JSON in request body' }, { status: 400 });
    }

    if (body.data && Array.isArray(body.data)) {
      const convertToBoolean = (value: any): boolean => {
        if (typeof value === 'boolean') return value;
        if (typeof value === 'string') {
          const lower = value.toLowerCase().trim();
          return lower === 'true' || lower === '1' || lower === 'yes';
        }
        return Boolean(value);
      };

      const validatedData = body.data
        .map((item: any) => {
          const parsed = ProgramSchema.safeParse({
            ...item,
            totalSemesters: Number(item.totalSemesters) || 8,
            isNEP: convertToBoolean(item.isNEP),
            description: item.description || '',
          });
          if (!parsed.success) {
            console.error('CSV validation error for item:', item, parsed.error.flatten());
            return null;
          }
          return parsed.data;
        })
        .filter(Boolean);

      if (validatedData.length === 0 && body.data.length > 0) {
        return NextResponse.json({ error: 'No valid data to import. Please check CSV format.' }, { status: 400 });
      }

      await savePrograms(validatedData);
      return NextResponse.json({ success: true, importedCount: validatedData.length, data: validatedData });
    }

    const result = ProgramSchema.safeParse(body);
    if (!result.success) {
      return NextResponse.json({ error: result.error.message }, { status: 400 });
    }

    const existing = await findByCustomId('programs', result.data.id);
    if (existing) {
      return NextResponse.json({ error: 'Program with this id already exists' }, { status: 409 });
    }

    const programToAdd = { ...result.data, description: result.data.description ?? '' };
    await savePrograms([programToAdd]);
    return NextResponse.json(programToAdd, { status: 201 });
  } catch (error) {
    console.error('Error updating programs:', error);
    return NextResponse.json({ error: 'Failed to update programs data' }, { status: 500 });
  }
}

export async function PUT(request: NextRequest) {
  try {
    const body = await request.json();
    const result = ProgramSchema.safeParse(body);
    if (!result.success) {
      return NextResponse.json({ error: result.error.message }, { status: 400 });
    }

    const programToUpdate = { ...result.data, description: result.data.description ?? '' };
    const updated = await update('programs', programToUpdate.id, {
      name: programToUpdate.name,
      code: programToUpdate.code,
      total_semesters: programToUpdate.totalSemesters,
      description: programToUpdate.description,
      is_nep: programToUpdate.isNEP,
    });

    if (!updated) {
      return NextResponse.json({ error: 'Program not found' }, { status: 404 });
    }

    return NextResponse.json(transformProgramsFromDB([updated])[0]);
  } catch (error) {
    console.error('Failed to update program:', error);
    return NextResponse.json({ error: 'Failed to update program' }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id') || searchParams.get('programId');

    if (!id) {
      return NextResponse.json({ error: 'id or programId query parameter required' }, { status: 400 });
    }

    const existing = await findByCustomId('programs', id);
    if (!existing) {
      return NextResponse.json({ error: 'Program not found' }, { status: 404 });
    }

    await deleteOne('programs', id);
    return NextResponse.json({ success: true, deleted: transformProgramsFromDB([existing])[0] });
  } catch (error) {
    console.error('Failed to delete program:', error);
    return NextResponse.json({ error: 'Failed to delete program' }, { status: 500 });
  }
}
