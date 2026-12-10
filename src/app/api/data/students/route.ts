import { NextRequest, NextResponse } from 'next/server';
import { deleteOne, getAll, insertMany, parseJsonField, update } from '@/server/sqlite';
import { StudentSchema } from '@/lib/data-schemas';

function transformStudentsFromDB(dbStudents: any[]) {
  return dbStudents.map((student) => ({
    id: student.custom_id,
    name: student.name,
    studentId: student.student_id,
    programId: student.program_id || 'BTCSE',
    currentSemester: student.current_semester || 1,
    sectionId: student.section_id || undefined,
    electives: parseJsonField<string[]>(student.electives, []),
    credits: Number(student.credits) || 0,
    enrolledCourses: parseJsonField<string[]>(student.enrolled_courses, []),
    department: student.department || 'CSE',
  }));
}

async function getStudents() {
  const data = await getAll('students');
  return transformStudentsFromDB(data);
}

async function saveStudents(data: any[]) {
  if (data.length === 0) return;
  const dbData = data.map((student: any) => ({
    custom_id: student.id,
    name: student.name,
    student_id: student.studentId,
    program_id: student.programId,
    current_semester: student.currentSemester,
    section_id: student.sectionId || null,
    electives: student.electives || [],
    credits: Number(student.credits) || 0,
    enrolled_courses: student.enrolledCourses || [],
    department: student.department || 'CSE',
  }));
  await insertMany('students', dbData);
}

export async function GET() {
  try {
    const data = await getStudents();
    return NextResponse.json(data);
  } catch (error) {
    console.error('Error getting students from database:', error);
    return NextResponse.json({ error: 'Failed to fetch students data' }, { status: 500 });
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

    const validatedData = data
      .map((item) => {
        const electiveCodes = Array.isArray(item.electives)
          ? item.electives.map((e: string) => String(e).trim()).filter(Boolean)
          : String(item.electives || '')
              .split(',')
              .map((e: string) => e.trim())
              .filter(Boolean);

        function fixTypes(row: Record<string, any>) {
          const fixed: Record<string, any> = {};
          const numberFields = ['credits', 'currentSemester'];

          for (const key in row) {
            let val = row[key];
            if (typeof val === 'string') {
              val = val.trim();
              if (val === '') {
                val = undefined;
              } else if (!isNaN(Number(val)) && /^\d+(\.\d+)?$/.test(val)) {
                val = Number(val);
              }
            }
            if (numberFields.includes(key) && val !== undefined && val !== '') {
              val = Number(val);
            }
            if (val !== undefined) fixed[key] = val;
          }
          return fixed;
        }

        const fixedItem = fixTypes({
          ...item,
          electives: electiveCodes,
          credits: Number(item.credits) || 0,
          currentSemester: Number(item.currentSemester) || 1,
          department: item.department || 'CSE',
          programId: item.programId || 'BTCSE',
          sectionId: item.sectionId || 'SEC001',
          enrolledCourses: Array.isArray(item.enrolledCourses) ? item.enrolledCourses : [],
        });

        const parsed = StudentSchema.safeParse(fixedItem);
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

    await saveStudents(validatedData);

    return NextResponse.json({ success: true, importedCount: validatedData.length });
  } catch (error) {
    console.error('Error updating students:', error);
    return NextResponse.json({ error: 'Failed to update students data' }, { status: 500 });
  }
}

export async function PUT(request: NextRequest) {
  try {
    const body = await request.json();
    const { searchParams } = new URL(request.url);
    const studentId = searchParams.get('studentId');

    if (!studentId) {
      return NextResponse.json({ error: 'Student ID is required' }, { status: 400 });
    }

    const validatedData = StudentSchema.safeParse(body);
    if (!validatedData.success) {
      return NextResponse.json(
        { error: 'Validation failed', details: validatedData.error.flatten() },
        { status: 400 }
      );
    }

    const dbData = {
      custom_id: validatedData.data.id,
      name: validatedData.data.name,
      student_id: validatedData.data.studentId,
      program_id: validatedData.data.programId,
      current_semester: validatedData.data.currentSemester,
      section_id: validatedData.data.sectionId || null,
      electives: validatedData.data.electives,
      credits: validatedData.data.credits,
      enrolled_courses: validatedData.data.enrolledCourses,
      department: validatedData.data.department,
    };

    const updatedStudent = await update('students', studentId, dbData);
    if (!updatedStudent) {
      return NextResponse.json({ error: 'Student not found' }, { status: 404 });
    }

    const responseData = transformStudentsFromDB([updatedStudent])[0];
    return NextResponse.json({ message: 'Student updated successfully', student: responseData });
  } catch (error) {
    console.error('Failed to update student:', error);
    return NextResponse.json({ error: 'Failed to update student' }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const studentId = searchParams.get('studentId');

    if (!studentId) {
      return NextResponse.json({ error: 'Student ID is required' }, { status: 400 });
    }

    const deleted = await deleteOne('students', studentId);
    if (!deleted) {
      return NextResponse.json({ error: 'Student not found' }, { status: 404 });
    }

    return NextResponse.json({ message: 'Student deleted successfully' });
  } catch (error) {
    console.error('Failed to delete student:', error);
    return NextResponse.json({ error: 'Failed to delete student' }, { status: 500 });
  }
}
