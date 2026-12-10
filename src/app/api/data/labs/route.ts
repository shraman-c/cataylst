import { NextRequest, NextResponse } from 'next/server';
import { LabSchema } from '@/lib/data-schemas';
import { deleteOne, getAll, insertMany, parseJsonField, update } from '@/server/sqlite';

function transformLabFromDB(lab: any) {
  return {
    id: lab.custom_id,
    name: lab.name,
    labCode: lab.lab_code,
    departmentCode: lab.department_code,
    capacity: Number(lab.capacity) || 0,
    equipment: parseJsonField<string[]>(lab.equipment, []),
    labIncharge: lab.lab_incharge || undefined,
    isActive: Boolean(lab.is_active ?? 1),
    location: lab.location || '',
    description: lab.description || '',
    createdAt: lab.created_at,
    updatedAt: lab.updated_at,
  };
}

export async function GET() {
  try {
    const rows = await getAll('labs');
    return NextResponse.json(rows.map(transformLabFromDB));
  } catch (error) {
    console.error('Failed to fetch labs:', error);
    return NextResponse.json({ error: 'Failed to fetch labs' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    if (body?.data && Array.isArray(body.data)) {
      const validated = body.data
        .map((item: any) => {
          const parsed = LabSchema.safeParse({
            ...item,
            capacity: Number(item.capacity) || 30,
            equipment: Array.isArray(item.equipment)
              ? item.equipment
              : String(item.equipment || '')
                  .split(',')
                  .map((x: string) => x.trim())
                  .filter(Boolean),
          });
          return parsed.success ? parsed.data : null;
        })
        .filter(Boolean);

      if (validated.length === 0 && body.data.length > 0) {
        return NextResponse.json({ error: 'No valid lab data to import' }, { status: 400 });
      }

      await insertMany(
        'labs',
        validated.map((lab: any) => ({
          custom_id: lab.id,
          name: lab.name,
          lab_code: lab.labCode,
          department_code: lab.departmentCode,
          capacity: lab.capacity,
          equipment: lab.equipment,
          lab_incharge: lab.labIncharge || null,
          is_active: lab.isActive !== false,
          location: lab.location || '',
          description: lab.description || '',
        }))
      );

      return NextResponse.json({ success: true, importedCount: validated.length }, { status: 201 });
    }

    const validation = LabSchema.safeParse(body);
    if (!validation.success) {
      return NextResponse.json(
        { error: 'Invalid lab data', details: validation.error.errors },
        { status: 400 }
      );
    }

    const lab = validation.data;
    const inserted = await insertMany('labs', [
      {
        custom_id: lab.id,
        name: lab.name,
        lab_code: lab.labCode,
        department_code: lab.departmentCode,
        capacity: lab.capacity,
        equipment: lab.equipment,
        lab_incharge: lab.labIncharge || null,
        is_active: lab.isActive !== false,
        location: lab.location || '',
        description: lab.description || '',
      },
    ]);

    return NextResponse.json(inserted[0] ? transformLabFromDB(inserted[0]) : lab, { status: 201 });
  } catch (error) {
    console.error('Failed to create lab:', error);
    return NextResponse.json({ error: 'Failed to create lab' }, { status: 500 });
  }
}

export async function PUT(request: NextRequest) {
  try {
    const body = await request.json();
    const validation = LabSchema.safeParse(body);
    if (!validation.success) {
      return NextResponse.json(
        { error: 'Invalid lab data', details: validation.error.errors },
        { status: 400 }
      );
    }

    const lab = validation.data;
    const updated = await update('labs', lab.id, {
      name: lab.name,
      lab_code: lab.labCode,
      department_code: lab.departmentCode,
      capacity: lab.capacity,
      equipment: lab.equipment,
      lab_incharge: lab.labIncharge || null,
      is_active: lab.isActive !== false,
      location: lab.location || '',
      description: lab.description || '',
    });

    if (!updated) {
      return NextResponse.json({ error: 'Lab not found' }, { status: 404 });
    }

    return NextResponse.json(transformLabFromDB(updated));
  } catch (error) {
    console.error('Failed to update lab:', error);
    return NextResponse.json({ error: 'Failed to update lab' }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json({ error: 'Lab ID is required' }, { status: 400 });
    }

    const deleted = await deleteOne('labs', id);
    if (!deleted) {
      return NextResponse.json({ error: 'Lab not found' }, { status: 404 });
    }

    return NextResponse.json({ message: 'Lab deleted successfully' });
  } catch (error) {
    console.error('Failed to delete lab:', error);
    return NextResponse.json({ error: 'Failed to delete lab' }, { status: 500 });
  }
}
