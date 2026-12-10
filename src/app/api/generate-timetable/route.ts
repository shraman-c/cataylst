import { NextRequest, NextResponse } from 'next/server';
import { GenerateTimetableInputSchema } from '@/lib/types';
import { runGeneticAlgorithm } from '@/lib/genetic-algorithm';
import { replaceAll } from '@/server/sqlite';

export const maxDuration = 120;

const DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

function getDayNumber(day: string): number {
  const index = DAY_NAMES.findIndex((d) => d.toLowerCase() === String(day || '').toLowerCase());
  return index !== -1 ? index : 1;
}

async function saveTimetable(data: any[]) {
  const dbData = data.map((entry: any, index: number) => {
    const day = entry.day || 'Monday';
    return {
      custom_id: entry._id || entry.id || `TT${Date.now()}_${index}`,
      day,
      day_of_week: typeof entry.day === 'string' ? getDayNumber(entry.day) : entry.day_of_week || 1,
      time_start: entry.timeStart || entry.start_time,
      time_end: entry.timeEnd || entry.end_time,
      course_id: entry.courseId || entry.course_id,
      teacher_id: entry.teacherId || entry.teacher_id,
      room_id: entry.roomId || entry.room_id,
      semester: entry.semester || 1,
      program_id: entry.programId || entry.program_id || 'BTCSE',
      section: entry.section || 'A',
      section_id: entry.sectionId || entry.section_id || entry.section || 'A',
      academic_year: entry.academic_year || '2024-25',
      is_active: entry.is_active !== false,
    };
  });

  await replaceAll('timetables', dbData);
}

export async function POST(req: NextRequest) {
  try {
    let body;
    try {
      body = await req.json();
    } catch {
      return NextResponse.json({ error: 'Invalid JSON in request body' }, { status: 400 });
    }

    const parsedData = GenerateTimetableInputSchema.safeParse(body);
    if (!parsedData.success) {
      return NextResponse.json(
        {
          error: 'Invalid input data',
          details: parsedData.error.flatten(),
          issues: parsedData.error.issues,
        },
        { status: 400 }
      );
    }

    const {
      students,
      teachers,
      courses,
      rooms,
      programs,
      generationMode,
      targetSemester,
      targetProgramId,
      targetSection,
    } = parsedData.data;

    const config = {
      generationMode,
      targetSemester,
      targetProgramId,
      targetSection,
      programs,
    };

    const result = runGeneticAlgorithm(students, teachers, courses, rooms, config);

    const timetableToInsert = result.bestTimetable.map((slot, index) => {
      const { id: _ignored, ...rest } = slot;
      return {
        ...rest,
        _id: `${slot.courseId}-${slot.day}-${slot.timeStart}-${index}`,
      };
    });

    await saveTimetable(timetableToInsert);

    const finalTimetableForClient = timetableToInsert.map((slot) => ({
      ...slot,
      id: slot._id,
    }));

    return NextResponse.json({
      timetable: finalTimetableForClient,
      bestScore: result.bestScore,
      generations: result.generations,
    });
  } catch (error: any) {
    console.error('Timetable Generation API Error:', error);
    return NextResponse.json({ error: error.message || 'An unexpected error occurred.' }, { status: 500 });
  }
}
