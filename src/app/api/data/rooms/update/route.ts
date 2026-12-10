import { NextRequest, NextResponse } from 'next/server';
import { RoomSchema } from '@/lib/data-schemas';
import { findByCustomId, update } from '@/server/sqlite';

export async function PUT(req: NextRequest) {
  try {
    let body;
    try {
      body = await req.json();
    } catch {
      return NextResponse.json({ error: 'Invalid JSON in request body' }, { status: 400 });
    }

    const { roomId, updates } = body;

    if (!roomId) {
      return NextResponse.json({ error: 'Room ID is required' }, { status: 400 });
    }

    if (!updates || typeof updates !== 'object') {
      return NextResponse.json({ error: 'Updates object is required' }, { status: 400 });
    }

    const existing = await findByCustomId('rooms', roomId);
    if (!existing) {
      return NextResponse.json({ error: 'Room not found' }, { status: 404 });
    }

    const currentRoom = {
      id: existing.custom_id,
      name: existing.name,
      capacity: Number(existing.capacity) || 0,
      isLab: Boolean(existing.is_lab),
    };

    const candidate = { ...currentRoom, ...updates };
    const parsed = RoomSchema.safeParse(candidate);
    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Invalid room data', details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const updated = await update('rooms', roomId, {
      name: parsed.data.name,
      capacity: parsed.data.capacity,
      is_lab: parsed.data.isLab,
    });

    const responseRoom = updated
      ? {
          id: updated.custom_id,
          name: updated.name,
          capacity: Number(updated.capacity) || 0,
          isLab: Boolean(updated.is_lab),
        }
      : parsed.data;

    return NextResponse.json({
      success: true,
      message: 'Room updated successfully',
      room: responseRoom,
    });
  } catch (error) {
    console.error('Error updating room:', error);
    return NextResponse.json({ error: 'Failed to update room' }, { status: 500 });
  }
}
