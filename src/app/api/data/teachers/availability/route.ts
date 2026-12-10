import { NextRequest, NextResponse } from 'next/server';
import { findByCustomId, parseJsonField, update } from '@/server/sqlite';
import { TeacherSchema } from '@/lib/data-schemas';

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
    const { teacherId, availability } = body;

    if (!teacherId || !availability || typeof availability !== 'object') {
      return NextResponse.json({ error: 'teacherId and availability object are required' }, { status: 400 });
    }

    const existing = await findByCustomId('teachers', teacherId);
    if (!existing) {
      return NextResponse.json({ error: 'Teacher not found' }, { status: 404 });
    }

    const teacher = {
      id: existing.custom_id,
      name: existing.name,
      teacherId: existing.teacher_id,
      subjects: parseJsonField<string[]>(existing.subjects, []),
      availability,
      department: existing.department || 'CSE',
      designation: existing.designation || 'Assistant Professor',
      departmentalRole: existing.departmental_role || 'Teacher',
      departmentalPermissions: parseJsonField(existing.departmental_permissions, DEFAULT_PERMISSIONS),
      isActive: Boolean(existing.is_active ?? 1),
    };

    const parsed = TeacherSchema.safeParse(teacher);
    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Invalid availability format', details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const updateResult = await update('teachers', teacherId, { availability });
    if (!updateResult) {
      return NextResponse.json({ error: 'Failed to update teacher availability' }, { status: 500 });
    }

    return NextResponse.json({ success: true, teacher: parsed.data });
  } catch (e: any) {
    console.error('Availability update failed:', e);
    return NextResponse.json({ error: 'Failed to update availability' }, { status: 500 });
  }
}
