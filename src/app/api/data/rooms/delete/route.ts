import { NextRequest, NextResponse } from 'next/server';
import { deleteOne, findByCustomId, query } from '@/server/sqlite';

export async function DELETE(req: NextRequest) {
  try {
    const body = await req.json();
    const { roomId } = body;

    if (!roomId || typeof roomId !== 'string') {
      return NextResponse.json({ error: 'roomId is required' }, { status: 400 });
    }

    const existing = await findByCustomId('rooms', roomId);
    if (!existing) {
      return NextResponse.json({ error: 'Room not found', roomId }, { status: 404 });
    }

    const dependencies = await query('SELECT id FROM timetables WHERE room_id = ?', [roomId]);
    if (dependencies.length > 0) {
      return NextResponse.json(
        {
          error: 'Cannot delete room',
          reason: 'Room is used in timetable entries',
          dependencies: dependencies.length,
        },
        { status: 409 }
      );
    }

    const deleted = await deleteOne('rooms', roomId);
    if (!deleted) {
      return NextResponse.json({ error: 'Failed to delete room' }, { status: 500 });
    }

    return NextResponse.json({
      success: true,
      message: `Room "${existing.name}" deleted successfully`,
      deletedRoomId: roomId,
    });
  } catch (error: any) {
    console.error('Room delete error:', error);
    return NextResponse.json({ error: 'Internal server error', details: error.message }, { status: 500 });
  }
}
