import { NextRequest, NextResponse } from 'next/server';
import { deleteOne, getAll, query, replaceAll } from '@/server/sqlite';
import { z } from 'zod';

const DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

function getDayNumber(day: string): number {
  const index = DAY_NAMES.findIndex((d) => d.toLowerCase() === String(day || '').toLowerCase());
  return index !== -1 ? index : 1;
}

function getDayName(dayOfWeek: number): string {
  return DAY_NAMES[dayOfWeek] || 'Monday';
}

function transformTimetableFromDB(rows: any[]) {
  return rows.map((row) => ({
    id: row.custom_id,
    _id: row.custom_id,
    day: row.day || getDayName(row.day_of_week),
    timeStart: row.time_start,
    timeEnd: row.time_end,
    courseId: row.course_id,
    teacherId: row.teacher_id,
    roomId: row.room_id,
    semester: row.semester || 1,
    programId: row.program_id || 'BTCSE',
    section: row.section || row.section_id || 'A',
  }));
}

function toDbTimetableRow(entry: any, index: number) {
  const day =
    typeof entry.day === 'string' && entry.day
      ? entry.day
      : getDayName(typeof entry.day_of_week === 'number' ? entry.day_of_week : 1);
  return {
    custom_id: entry.custom_id || entry._id || entry.id || `TT${Date.now()}_${index}`,
    day,
    day_of_week: typeof entry.day_of_week === 'number' ? entry.day_of_week : getDayNumber(day),
    time_start: entry.timeStart || entry.start_time || '09:30',
    time_end: entry.timeEnd || entry.end_time || '10:30',
    course_id: entry.courseId || entry.course_id || '',
    teacher_id: entry.teacherId || entry.teacher_id || '',
    room_id: entry.roomId || entry.room_id || '',
    semester: Number(entry.semester) || 1,
    program_id: entry.programId || entry.program_id || 'BTCSE',
    section: entry.section || entry.section_id || 'A',
    section_id: entry.section_id || entry.sectionId || entry.section || 'A',
    academic_year: entry.academic_year || '2024-25',
    is_active: entry.is_active !== false,
  };
}

const TimetableEntrySchema = z.object({
  id: z.string().optional(),
  custom_id: z.string().optional(),
  section_id: z.string().optional(),
  section: z.string().optional(),
  program_id: z.string().optional(),
  course_id: z.string(),
  teacher_id: z.string(),
  room_id: z.string(),
  day_of_week: z.number().min(0).max(6),
  day: z.string().optional(),
  start_time: z.string(),
  end_time: z.string(),
  semester: z.number().min(1).max(10),
  academic_year: z.string().default('2024-25'),
  is_active: z.boolean().default(true),
});

async function saveTimetableToDatabase(timetableData: any[]) {
  const dbData = timetableData.map(toDbTimetableRow);
  await replaceAll('timetables', dbData);
}

export async function GET() {
  try {
    const rows = await getAll('timetables');
    return NextResponse.json(transformTimetableFromDB(rows));
  } catch (error) {
    console.error('Failed to fetch timetable data:', error);
    return NextResponse.json({ error: 'Failed to fetch timetable data' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const contentType = req.headers.get('content-type') || '';

    if (contentType.includes('text/csv') || contentType.includes('application/csv')) {
      const csvData = await req.text();
      const lines = csvData.split('\n').filter((line) => line.trim());

      if (lines.length < 2) {
        return NextResponse.json({ error: 'CSV must have header and at least one data row' }, { status: 400 });
      }

      const headers = lines[0].split(',').map((h) => h.trim().replace(/"/g, ''));
      const timetableData: any[] = [];
      const errors: string[] = [];

      for (let i = 1; i < lines.length; i++) {
        const values = lines[i].split(',').map((v) => v.trim().replace(/"/g, ''));
        const item: Record<string, string> = {};

        headers.forEach((header, index) => {
          item[header] = values[index] || '';
        });

        const dayStr = item.day || (item.day_of_week ? getDayName(Number(item.day_of_week)) : 'Monday');
        const timetableEntry = {
          custom_id: item.id || item.custom_id || `TT${Date.now()}_${i}`,
          section_id: item.sectionId || item.section_id || item.section || 'A',
          section: item.section || item.sectionId || 'A',
          program_id: item.programId || item.program_id || 'BTCSE',
          course_id: item.courseId || item.course_id,
          teacher_id: item.teacherId || item.teacher_id,
          room_id: item.roomId || item.room_id,
          day: dayStr,
          day_of_week: item.day_of_week && !isNaN(Number(item.day_of_week))
            ? Number(item.day_of_week)
            : getDayNumber(dayStr),
          start_time: item.start_time || item.timeStart,
          end_time: item.end_time || item.timeEnd,
          semester: Number(item.semester) || 1,
          academic_year: item.academic_year || '2024-25',
          is_active: item.is_active !== 'false',
        };

        const parsed = TimetableEntrySchema.safeParse(timetableEntry);
        if (parsed.success) {
          timetableData.push(parsed.data);
        } else {
          errors.push(`Row ${i}: ${parsed.error.message}`);
        }
      }

      if (errors.length > 0) {
        return NextResponse.json({ error: 'Validation errors occurred', details: errors }, { status: 400 });
      }

      await saveTimetableToDatabase(timetableData);
      return NextResponse.json({
        message: `Successfully uploaded ${timetableData.length} timetable entries`,
        count: timetableData.length,
      });
    }

    const body = await req.json();
    if (Array.isArray(body)) {
      await saveTimetableToDatabase(body);
      return NextResponse.json({
        message: `Successfully updated timetable with ${body.length} entries`,
        count: body.length,
      });
    }

    const currentRows = await getAll('timetables');
    const currentTimetable = transformTimetableFromDB(currentRows);
    currentTimetable.push(body);
    await saveTimetableToDatabase(currentTimetable);

    return NextResponse.json({
      message: 'Successfully added timetable entry',
      data: body,
    });
  } catch (error) {
    console.error('Failed to upload timetable:', error);
    return NextResponse.json({ error: 'Failed to upload timetable' }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  try {
    const body = await req.json();
    if (!Array.isArray(body)) {
      return NextResponse.json({ error: 'Expected an array of timetable entries' }, { status: 400 });
    }

    await saveTimetableToDatabase(body);
    return NextResponse.json({
      message: `Successfully updated entire timetable with ${body.length} entries`,
      count: body.length,
    });
  } catch (error) {
    console.error('Failed to update timetable:', error);
    return NextResponse.json({ error: 'Failed to update timetable' }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const entryId = searchParams.get('id');

    if (entryId) {
      await deleteOne('timetables', entryId);
      return NextResponse.json({ message: 'Timetable entry deleted successfully' });
    }

    await query('DELETE FROM timetables');
    return NextResponse.json({ message: 'Entire timetable cleared successfully' });
  } catch (error) {
    console.error('Failed to delete timetable:', error);
    return NextResponse.json({ error: 'Failed to delete timetable' }, { status: 500 });
  }
}
