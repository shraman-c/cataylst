import { NextRequest, NextResponse } from 'next/server';
import { findByCustomId, update } from '@/server/sqlite';

export async function PUT(req: NextRequest) {
  try {
    const body = await req.json();
    const { courseId, updates } = body;

    if (!courseId || !updates || typeof updates !== 'object') {
      return NextResponse.json({ error: 'courseId and updates object are required' }, { status: 400 });
    }

    function fixTypes(row: Record<string, any>) {
      const fixed: Record<string, any> = {};
      const numberFields = ['credits', 'classesPerWeek', 'semester', 'currentSemester', 'capacity', 'currentEnrollment', 'totalSemesters'];
      for (const key in row) {
        let val = row[key];
        if (typeof val === 'string') {
          if (val.trim().toLowerCase() === 'true') {
            val = true;
          } else if (val.trim().toLowerCase() === 'false') {
            val = false;
          } else if (!isNaN(Number(val)) && val.trim() !== '' && /^\d+(\.\d+)?$/.test(val)) {
            val = Number(val);
          } else if (val.startsWith('[') && val.endsWith(']')) {
            try {
              val = JSON.parse(val);
            } catch {}
          } else if (val === '') {
            val = undefined;
          }
        }
        if (numberFields.includes(key) && val !== undefined && val !== '') {
          if (typeof val === 'boolean') {
            val = val ? 1 : 0;
          } else if (typeof val === 'string' || typeof val === 'number') {
            val = Number(val);
          }
        }
        if (val !== undefined) fixed[key] = val;
      }
      return fixed;
    }

    const fixedUpdates = fixTypes(updates);
    const existingCourse = await findByCustomId('courses', courseId);
    if (!existingCourse) {
      return NextResponse.json({ error: 'Course not found', courseId }, { status: 404 });
    }

    const updateData: Record<string, unknown> = {};
    if (fixedUpdates.name !== undefined) updateData.name = fixedUpdates.name;
    if (fixedUpdates.department !== undefined) updateData.department = fixedUpdates.department;
    if (fixedUpdates.credits !== undefined) updateData.credits = fixedUpdates.credits;
    if (fixedUpdates.classesPerWeek !== undefined) updateData.classes_per_week = fixedUpdates.classesPerWeek;
    if (fixedUpdates.isLab !== undefined) updateData.is_lab = fixedUpdates.isLab;
    if (fixedUpdates.semester !== undefined) updateData.semester = fixedUpdates.semester;
    if (fixedUpdates.isNEP !== undefined) updateData.is_nep = fixedUpdates.isNEP;
    if (fixedUpdates.nepCourseType !== undefined) updateData.nep_course_type = fixedUpdates.nepCourseType;

    const updated = await update('courses', courseId, updateData);
    if (!updated) {
      return NextResponse.json({ error: 'Failed to update course' }, { status: 500 });
    }

    return NextResponse.json({
      success: true,
      course: {
        id: updated.custom_id,
        name: updated.name,
        department: updated.department,
        credits: updated.credits,
        classesPerWeek: updated.classes_per_week,
        isLab: Boolean(updated.is_lab),
        semester: updated.semester,
        isNEP: Boolean(updated.is_nep),
        nepCourseType: updated.nep_course_type || undefined,
      },
    });
  } catch (error: any) {
    console.error('Course update error:', error);
    return NextResponse.json(
      { error: 'Internal server error', details: error?.message || String(error) },
      { status: 500 }
    );
  }
}
