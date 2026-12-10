import { NextRequest, NextResponse } from 'next/server';
import { findByCustomId, update } from '@/server/sqlite';

const DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

function getDayNumber(day: string): number {
  const index = DAY_NAMES.findIndex((d) => d.toLowerCase() === String(day || '').toLowerCase());
  return index !== -1 ? index : 1;
}

export async function PUT(req: NextRequest) {
  try {
    let body: any;
    let rawBody = '';

    try {
      rawBody = await req.text();
      body = JSON.parse(rawBody);
    } catch (e: any) {
      return NextResponse.json(
        {
          error: 'Invalid JSON in request body',
          details: e.message,
          receivedData: rawBody.substring(0, 200) + (rawBody.length > 200 ? '...' : ''),
        },
        { status: 400 }
      );
    }

    if (!body || typeof body !== 'object') {
      return NextResponse.json(
        { error: 'Request body must be a valid JSON object', receivedType: typeof body },
        { status: 400 }
      );
    }

    const { originalId, ...slotData } = body;
    if (!originalId) {
      return NextResponse.json({ error: 'originalId is required for updating.' }, { status: 400 });
    }

    const existing = await findByCustomId('timetables', originalId);
    if (!existing) {
      return NextResponse.json(
        { error: 'Timetable slot not found', searchedFor: originalId },
        { status: 404 }
      );
    }

    const dbUpdates: Record<string, unknown> = {};
    if (slotData.day !== undefined) {
      dbUpdates.day = slotData.day;
      dbUpdates.day_of_week = getDayNumber(slotData.day);
    }
    if (slotData.day_of_week !== undefined) {
      dbUpdates.day_of_week = slotData.day_of_week;
      if (slotData.day === undefined) {
        dbUpdates.day = DAY_NAMES[slotData.day_of_week] || existing.day;
      }
    }
    if (slotData.timeStart !== undefined || slotData.start_time !== undefined) {
      dbUpdates.time_start = slotData.timeStart || slotData.start_time;
    }
    if (slotData.timeEnd !== undefined || slotData.end_time !== undefined) {
      dbUpdates.time_end = slotData.timeEnd || slotData.end_time;
    }
    if (slotData.courseId !== undefined || slotData.course_id !== undefined) {
      dbUpdates.course_id = slotData.courseId || slotData.course_id;
    }
    if (slotData.teacherId !== undefined || slotData.teacher_id !== undefined) {
      dbUpdates.teacher_id = slotData.teacherId || slotData.teacher_id;
    }
    if (slotData.roomId !== undefined || slotData.room_id !== undefined) {
      dbUpdates.room_id = slotData.roomId || slotData.room_id;
    }
    if (slotData.semester !== undefined) dbUpdates.semester = Number(slotData.semester);
    if (slotData.programId !== undefined || slotData.program_id !== undefined) {
      dbUpdates.program_id = slotData.programId || slotData.program_id;
    }
    if (slotData.section !== undefined) {
      dbUpdates.section = slotData.section;
      dbUpdates.section_id = slotData.section;
    }

    const updated = await update('timetables', originalId, dbUpdates);
    if (!updated) {
      return NextResponse.json({ error: 'Failed to update timetable slot' }, { status: 500 });
    }

    return NextResponse.json({
      success: true,
      updatedSlot: {
        id: updated.custom_id,
        _id: updated.custom_id,
        day: updated.day,
        timeStart: updated.time_start,
        timeEnd: updated.time_end,
        courseId: updated.course_id,
        teacherId: updated.teacher_id,
        roomId: updated.room_id,
        semester: updated.semester,
        programId: updated.program_id,
        section: updated.section,
      },
    });
  } catch (error: any) {
    console.error('Failed to update timetable slot:', error);
    return NextResponse.json(
      { error: 'Failed to update timetable slot', details: error.message },
      { status: 500 }
    );
  }
}
