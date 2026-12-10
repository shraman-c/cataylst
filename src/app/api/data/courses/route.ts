import { NextRequest, NextResponse } from 'next/server';
import { deleteOne, getAll, insertMany, update } from '@/server/sqlite';
import { CourseSchema } from '@/lib/data-schemas';

function transformCoursesFromDB(dbCourses: any[]) {
  return dbCourses.map((course) => ({
    id: course.custom_id,
    name: course.name,
    department: course.department || 'General',
    credits: course.credits || 0,
    classesPerWeek: course.classes_per_week || 1,
    isLab: Boolean(course.is_lab),
    semester: course.semester || 1,
    isNEP: Boolean(course.is_nep),
    nepCourseType: course.nep_course_type || undefined,
  }));
}

async function getCourses() {
  const data = await getAll('courses');
  return transformCoursesFromDB(data);
}

async function saveCourses(data: any[]) {
  if (data.length === 0) return;
  const dbData = data.map((course: any) => ({
    custom_id: course.id,
    name: course.name,
    department: course.department,
    credits: course.credits,
    classes_per_week: course.classesPerWeek,
    is_lab: Boolean(course.isLab),
    semester: course.semester,
    program_id: course.programId || 'BTCSE',
    is_nep: Boolean(course.isNEP),
    nep_course_type: course.nepCourseType || null,
  }));
  await insertMany('courses', dbData);
}

export async function GET() {
  try {
    const data = await getCourses();
    return NextResponse.json(data);
  } catch (error) {
    console.error('Error getting courses from database:', error);
    return NextResponse.json({ error: 'Failed to fetch courses data' }, { status: 500 });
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
    const { data } = body;
    if (!Array.isArray(data)) {
      return NextResponse.json({ error: 'Invalid data format, expected an array.' }, { status: 400 });
    }

    function fixTypes(row: Record<string, any>) {
      const fixed: Record<string, any> = {};
      const numberFields = ['credits', 'classesPerWeek', 'semester', 'currentSemester', 'capacity', 'currentEnrollment', 'totalSemesters'];
      const booleanFields = ['isLab', 'isElective', 'isNEP'];

      const convertToBoolean = (value: any): boolean => {
        if (typeof value === 'boolean') return value;
        if (typeof value === 'string') {
          const lower = value.toLowerCase().trim();
          return lower === 'true' || lower === '1' || lower === 'yes';
        }
        return Boolean(value);
      };

      for (const key in row) {
        let val = row[key];
        if (typeof val === 'string') {
          val = val.trim();
          if (val === '') {
            val = undefined;
          } else if (booleanFields.includes(key)) {
            val = convertToBoolean(val);
          } else if (val.toLowerCase() === 'true') {
            val = true;
          } else if (val.toLowerCase() === 'false') {
            val = false;
          } else if (!isNaN(Number(val)) && /^\d+(\.\d+)?$/.test(val)) {
            val = Number(val);
          } else if (val.startsWith('[') && val.endsWith(']')) {
            try {
              val = JSON.parse(val);
            } catch {}
          }
        }
        if (numberFields.includes(key) && val !== undefined && val !== '') {
          if (typeof val === 'boolean') {
            val = val ? 1 : 0;
          } else if (typeof val === 'string' || typeof val === 'number') {
            val = Number(val);
          }
        }
        if (booleanFields.includes(key) && val !== undefined) {
          val = convertToBoolean(val);
        }
        if (val !== undefined) fixed[key] = val;
      }

      fixed.department = fixed.department || 'CSE';
      fixed.programId = fixed.programId || 'BTCSE';
      fixed.isElective = fixed.isElective || false;
      fixed.prerequisiteCourses = fixed.prerequisiteCourses || [];

      return fixed;
    }

    const validatedData = data
      .map((item) => {
        const parsed = CourseSchema.safeParse(fixTypes(item));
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

    await saveCourses(validatedData);

    return NextResponse.json({ success: true, importedCount: validatedData.length });
  } catch (error) {
    console.error('Error updating courses:', error);
    return NextResponse.json({ error: 'Failed to update courses data' }, { status: 500 });
  }
}

export async function PUT(request: NextRequest) {
  try {
    const body = await request.json();
    const { searchParams } = new URL(request.url);
    const courseId = searchParams.get('courseId');

    if (!courseId) {
      return NextResponse.json({ error: 'Course ID is required' }, { status: 400 });
    }

    const validatedData = CourseSchema.safeParse(body);
    if (!validatedData.success) {
      return NextResponse.json(
        { error: 'Validation failed', details: validatedData.error.flatten() },
        { status: 400 }
      );
    }

    const dbData = {
      custom_id: validatedData.data.id,
      name: validatedData.data.name,
      department: validatedData.data.department,
      credits: validatedData.data.credits,
      classes_per_week: validatedData.data.classesPerWeek,
      is_lab: validatedData.data.isLab,
      semester: validatedData.data.semester,
      program_id: 'BTCSE',
      is_nep: validatedData.data.isNEP,
      nep_course_type: validatedData.data.nepCourseType || null,
    };

    const updatedCourse = await update('courses', courseId, dbData);
    if (!updatedCourse) {
      return NextResponse.json({ error: 'Course not found' }, { status: 404 });
    }

    const responseData = transformCoursesFromDB([updatedCourse])[0];
    return NextResponse.json({ message: 'Course updated successfully', course: responseData });
  } catch (error) {
    console.error('Failed to update course:', error);
    return NextResponse.json({ error: 'Failed to update course' }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const courseId = searchParams.get('courseId');

    if (!courseId) {
      return NextResponse.json({ error: 'Course ID is required' }, { status: 400 });
    }

    const deleted = await deleteOne('courses', courseId);
    if (!deleted) {
      return NextResponse.json({ error: 'Course not found' }, { status: 404 });
    }

    return NextResponse.json({ message: 'Course deleted successfully' });
  } catch (error) {
    console.error('Failed to delete course:', error);
    return NextResponse.json({ error: 'Failed to delete course' }, { status: 500 });
  }
}
