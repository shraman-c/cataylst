import { NextRequest, NextResponse } from 'next/server';
import { DepartmentSchema } from '@/lib/data-schemas';
import { deleteOne, getAll, insertMany, update } from '@/server/sqlite';

function transformDepartmentFromDB(dept: any) {
  return {
    code: dept.code,
    name: dept.name,
    description: dept.description || '',
    isActive: Boolean(dept.is_active ?? 1),
    createdAt: dept.created_at,
    updatedAt: dept.updated_at,
  };
}

export async function GET() {
  try {
    const rows = await getAll('departments');
    return NextResponse.json(rows.map(transformDepartmentFromDB));
  } catch (error) {
    console.error('Failed to fetch departments:', error);
    return NextResponse.json({ error: 'Failed to fetch departments' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    if (body?.data && Array.isArray(body.data)) {
      const validated = body.data
        .map((item: any) => {
          const res = DepartmentSchema.safeParse(item);
          return res.success ? res.data : null;
        })
        .filter(Boolean);

      if (validated.length === 0 && body.data.length > 0) {
        return NextResponse.json({ error: 'No valid department data to import' }, { status: 400 });
      }

      await insertMany(
        'departments',
        validated.map((d: any) => ({
          custom_id: d.code,
          code: d.code,
          name: d.name,
          description: d.description || '',
          is_active: d.isActive !== false,
        }))
      );

      return NextResponse.json({ success: true, importedCount: validated.length }, { status: 201 });
    }

    const validation = DepartmentSchema.safeParse(body);
    if (!validation.success) {
      return NextResponse.json(
        { error: 'Invalid department data', details: validation.error.errors },
        { status: 400 }
      );
    }

    const department = validation.data;
    const inserted = await insertMany('departments', [
      {
        custom_id: department.code,
        code: department.code,
        name: department.name,
        description: department.description || '',
        is_active: department.isActive !== false,
      },
    ]);

    return NextResponse.json(
      inserted[0] ? transformDepartmentFromDB(inserted[0]) : department,
      { status: 201 }
    );
  } catch (error) {
    console.error('Failed to create department:', error);
    return NextResponse.json({ error: 'Failed to create department' }, { status: 500 });
  }
}

export async function PUT(request: NextRequest) {
  try {
    const body = await request.json();
    const validation = DepartmentSchema.safeParse(body);
    if (!validation.success) {
      return NextResponse.json(
        { error: 'Invalid department data', details: validation.error.errors },
        { status: 400 }
      );
    }

    const department = validation.data;
    const updated = await update('departments', department.code, {
      name: department.name,
      description: department.description || '',
      is_active: department.isActive !== false,
    });

    if (!updated) {
      return NextResponse.json({ error: 'Department not found' }, { status: 404 });
    }

    return NextResponse.json(transformDepartmentFromDB(updated));
  } catch (error) {
    console.error('Failed to update department:', error);
    return NextResponse.json({ error: 'Failed to update department' }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const code = searchParams.get('code');

    if (!code) {
      return NextResponse.json({ error: 'Department code is required' }, { status: 400 });
    }

    const deleted = await deleteOne('departments', code);
    if (!deleted) {
      return NextResponse.json({ error: 'Department not found' }, { status: 404 });
    }

    return NextResponse.json({ message: 'Department deleted successfully' });
  } catch (error) {
    console.error('Failed to delete department:', error);
    return NextResponse.json({ error: 'Failed to delete department' }, { status: 500 });
  }
}
