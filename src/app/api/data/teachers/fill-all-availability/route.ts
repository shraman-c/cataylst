import { NextRequest, NextResponse } from 'next/server';
import { getAll, parseJsonField, update } from '@/server/sqlite';
import { TeacherSchema } from '@/lib/data-schemas';

const DEFAULT_PERMISSIONS = {
  canManageStudents: false,
  canManageCourses: false,
  canManageLabs: false,
  canViewReports: false,
  canManageSchedule: false,
};

export async function POST(_req: NextRequest) {
  try {
    const dbTeachers = await getAll('teachers');
    const fullDay = ['09:30-17:30'];
    const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    let updatedCount = 0;

    for (const row of dbTeachers) {
      const newAvailability: Record<string, string[]> = {};
      days.forEach((day) => {
        newAvailability[day] = [...fullDay];
      });

      const candidate = {
        id: row.custom_id,
        name: row.name,
        teacherId: row.teacher_id,
        subjects: parseJsonField<string[]>(row.subjects, []),
        availability: newAvailability,
        department: row.department || 'CSE',
        designation: row.designation || 'Assistant Professor',
        departmentalRole: row.departmental_role || 'Teacher',
        departmentalPermissions: parseJsonField(row.departmental_permissions, DEFAULT_PERMISSIONS),
        isActive: Boolean(row.is_active ?? 1),
      };

      const parsed = TeacherSchema.safeParse(candidate);
      if (parsed.success) {
        await update('teachers', row.custom_id, { availability: newAvailability });
        updatedCount++;
      }
    }

    return NextResponse.json({ success: true, updatedCount });
  } catch (e: any) {
    console.error('Fill all availability failed:', e);
    return NextResponse.json({ error: 'Failed to fill all availability' }, { status: 500 });
  }
}
