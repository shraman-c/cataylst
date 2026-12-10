import { NextRequest, NextResponse } from 'next/server';
import { deleteOne, findByCustomId, getAll, insertMany, parseJsonField, update } from '@/server/sqlite';
import { TeacherSchema } from '@/lib/data-schemas';

const DEFAULT_PERMISSIONS = {
  canManageStudents: false,
  canManageCourses: false,
  canManageLabs: false,
  canViewReports: false,
  canManageSchedule: false,
};

function transformTeachersFromDB(dbTeachers: any[]) {
  return dbTeachers.map((teacher) => ({
    id: teacher.custom_id,
    name: teacher.name,
    teacherId: teacher.teacher_id,
    subjects: parseJsonField<string[]>(teacher.subjects, []),
    availability: parseJsonField<Record<string, string[]>>(teacher.availability, {}),
    department: teacher.department || 'CSE',
    designation: teacher.designation || 'Assistant Professor',
    departmentalRole: teacher.departmental_role || 'Teacher',
    departmentalPermissions: parseJsonField(teacher.departmental_permissions, DEFAULT_PERMISSIONS),
    isActive: Boolean(teacher.is_active ?? 1),
  }));
}

async function getTeachers() {
  const data = await getAll('teachers');
  return transformTeachersFromDB(data);
}

async function saveTeachers(data: any[]) {
  if (data.length === 0) return;
  const dbData = data.map((teacher: any) => ({
    custom_id: teacher.id,
    name: teacher.name,
    teacher_id: teacher.teacherId,
    subjects: teacher.subjects || [],
    availability: teacher.availability || {},
    department: teacher.department || 'CSE',
    designation: teacher.designation || 'Assistant Professor',
    departmental_role: teacher.departmentalRole || 'Teacher',
    departmental_permissions: teacher.departmentalPermissions || DEFAULT_PERMISSIONS,
    is_active: teacher.isActive !== false,
  }));
  await insertMany('teachers', dbData);
}

export async function GET() {
  try {
    const data = await getTeachers();
    return NextResponse.json(data);
  } catch (error) {
    console.error('Error getting teachers:', error);
    return NextResponse.json({ error: 'Failed to fetch teachers data' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    let body;
    try {
      body = await req.json();
    } catch {
      return NextResponse.json({ error: 'Invalid JSON in request body' }, { status: 400 });
    }

    if (!body.data && body.id) {
      const defaultPermissions = {
        HOD: {
          canManageStudents: true,
          canManageCourses: true,
          canManageLabs: true,
          canViewReports: true,
          canManageSchedule: true,
        },
        Teacher: {
          canManageStudents: false,
          canManageCourses: true,
          canManageLabs: false,
          canViewReports: false,
          canManageSchedule: false,
        },
        'Teaching Assistant': { ...DEFAULT_PERMISSIONS },
        'Lab Incharge': {
          canManageStudents: false,
          canManageCourses: false,
          canManageLabs: true,
          canViewReports: false,
          canManageSchedule: false,
        },
      };

      const subjects = Array.isArray(body.subjects)
        ? body.subjects
        : String(body.subjects || '')
            .split(',')
            .map((sub) => sub.trim())
            .filter(Boolean);

      const teacherData = {
        ...body,
        subjects,
        departmentalPermissions:
          defaultPermissions[body.departmentalRole as keyof typeof defaultPermissions] ||
          defaultPermissions.Teacher,
      };

      const parsed = TeacherSchema.safeParse(teacherData);
      if (!parsed.success) {
        return NextResponse.json(
          { error: 'Validation failed', details: parsed.error.flatten() },
          { status: 400 }
        );
      }

      const existing = await findByCustomId('teachers', parsed.data.id);
      if (existing) {
        return NextResponse.json({ error: 'Teacher with this ID already exists' }, { status: 400 });
      }

      await saveTeachers([parsed.data]);
      return NextResponse.json({ success: true, teacher: parsed.data });
    }

    const { data } = body;
    if (!Array.isArray(data)) {
      return NextResponse.json({ error: 'Invalid data format, expected an array.' }, { status: 400 });
    }

    const convertToBoolean = (value: any): boolean => {
      if (typeof value === 'boolean') return value;
      if (typeof value === 'string') {
        const lower = value.toLowerCase().trim();
        return lower === 'true' || lower === '1' || lower === 'yes';
      }
      return Boolean(value);
    };

    const validatedData = data
      .map((item) => {
        let availability: Record<string, string[]> = {};
        try {
          if (typeof item.availability === 'string') {
            availability = JSON.parse(item.availability);
          } else if (typeof item.availability === 'object' && item.availability !== null) {
            availability = item.availability;
          }
        } catch {
          availability = {
            Monday: ['09:30-17:30'],
            Tuesday: ['09:30-17:30'],
            Wednesday: ['09:30-17:30'],
            Thursday: ['09:30-17:30'],
            Friday: ['09:30-17:30'],
            Saturday: ['09:30-12:30'],
          };
        }

        const subjects = Array.isArray(item.subjects)
          ? item.subjects.map((s: string) => String(s).trim()).filter(Boolean)
          : String(item.subjects || '')
              .split(',')
              .map((s: string) => s.trim())
              .filter(Boolean);

        const parsed = TeacherSchema.safeParse({
          ...item,
          subjects,
          availability,
          isActive: item.isActive === undefined ? true : convertToBoolean(item.isActive),
          department: item.department || 'CSE',
          designation: item.designation || 'Assistant Professor',
          departmentalRole: item.departmentalRole || 'Teacher',
          departmentalPermissions: item.departmentalPermissions || DEFAULT_PERMISSIONS,
        });

        if (!parsed.success) {
          console.error('CSV validation error for item:', item, parsed.error.flatten());
          return null;
        }
        return parsed.data;
      })
      .filter(Boolean);

    if (validatedData.length === 0 && data.length > 0) {
      return NextResponse.json({ error: 'No valid data to import. Please check CSV format.' }, { status: 400 });
    }

    await saveTeachers(validatedData);
    return NextResponse.json({ success: true, importedCount: validatedData.length });
  } catch (error) {
    console.error('Error updating teachers:', error);
    return NextResponse.json({ error: 'Failed to update teachers data' }, { status: 500 });
  }
}

export async function PUT(request: NextRequest) {
  try {
    const body = await request.json();
    const { searchParams } = new URL(request.url);
    const teacherId = searchParams.get('teacherId');

    if (!teacherId) {
      return NextResponse.json({ error: 'Teacher ID is required' }, { status: 400 });
    }

    const validatedData = TeacherSchema.safeParse(body);
    if (!validatedData.success) {
      return NextResponse.json(
        { error: 'Validation failed', details: validatedData.error.flatten() },
        { status: 400 }
      );
    }

    const dbData = {
      custom_id: validatedData.data.id,
      name: validatedData.data.name,
      teacher_id: validatedData.data.teacherId,
      subjects: validatedData.data.subjects,
      availability: validatedData.data.availability,
      department: validatedData.data.department,
      designation: validatedData.data.designation,
      departmental_role: validatedData.data.departmentalRole,
      departmental_permissions: validatedData.data.departmentalPermissions,
      is_active: validatedData.data.isActive,
    };

    const updatedTeacher = await update('teachers', teacherId, dbData);
    if (!updatedTeacher) {
      return NextResponse.json({ error: 'Teacher not found' }, { status: 404 });
    }

    const responseData = transformTeachersFromDB([updatedTeacher])[0];
    return NextResponse.json({ message: 'Teacher updated successfully', teacher: responseData });
  } catch (error) {
    console.error('Failed to update teacher:', error);
    return NextResponse.json({ error: 'Failed to update teacher' }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const teacherId = searchParams.get('teacherId');

    if (!teacherId) {
      return NextResponse.json({ error: 'Teacher ID is required' }, { status: 400 });
    }

    const deleted = await deleteOne('teachers', teacherId);
    if (!deleted) {
      return NextResponse.json({ error: 'Teacher not found' }, { status: 404 });
    }

    return NextResponse.json({ message: 'Teacher deleted successfully', deletedTeacherId: teacherId });
  } catch (error) {
    console.error('Failed to delete teacher:', error);
    return NextResponse.json({ error: 'Failed to delete teacher' }, { status: 500 });
  }
}
