import { NextRequest, NextResponse } from 'next/server';
import { TeacherSchema } from '@/lib/data-schemas';
import { findByCustomId, parseJsonField, update } from '@/server/sqlite';

const DEFAULT_PERMISSIONS = {
  canManageStudents: false,
  canManageCourses: false,
  canManageLabs: false,
  canViewReports: false,
  canManageSchedule: false,
};

export async function PUT(req: NextRequest) {
  try {
    const body = await req.json();
    const { teacherId, updates } = body;

    if (!teacherId || !updates || typeof updates !== 'object') {
      return NextResponse.json({ error: 'teacherId and updates object are required' }, { status: 400 });
    }

    const existing = await findByCustomId('teachers', teacherId);
    if (!existing) {
      return NextResponse.json({ error: 'Teacher not found' }, { status: 404 });
    }

    const currentTeacher = {
      id: existing.custom_id,
      name: existing.name,
      teacherId: existing.teacher_id,
      subjects: parseJsonField<string[]>(existing.subjects, []),
      availability: parseJsonField<Record<string, string[]>>(existing.availability, {}),
      department: existing.department || 'CSE',
      designation: existing.designation || 'Assistant Professor',
      departmentalRole: existing.departmental_role || 'Teacher',
      departmentalPermissions: parseJsonField(existing.departmental_permissions, DEFAULT_PERMISSIONS),
      isActive: Boolean(existing.is_active ?? 1),
    };

    const candidate = { ...currentTeacher, ...updates };
    const parsed = TeacherSchema.safeParse(candidate);
    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Invalid teacher data', details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    await update('teachers', teacherId, {
      name: parsed.data.name,
      teacher_id: parsed.data.teacherId,
      subjects: parsed.data.subjects,
      availability: parsed.data.availability,
      department: parsed.data.department,
      designation: parsed.data.designation,
      departmental_role: parsed.data.departmentalRole,
      departmental_permissions: parsed.data.departmentalPermissions,
      is_active: parsed.data.isActive,
    });

    return NextResponse.json({ success: true, teacher: parsed.data });
  } catch (e: any) {
    console.error('Teacher update failed:', e);
    return NextResponse.json({ error: 'Failed to update teacher' }, { status: 500 });
  }
}
