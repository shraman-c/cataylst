import { NextRequest, NextResponse } from 'next/server';
import { deleteOne, getAll, insertMany } from '@/server/sqlite';
import { RoomSchema } from '@/lib/data-schemas';

function transformRoomsFromDB(dbRooms: any[]) {
  return dbRooms.map((room) => ({
    id: room.custom_id,
    name: room.name,
    capacity: room.capacity || 0,
    isLab: Boolean(room.is_lab),
  }));
}

async function getRooms() {
  const data = await getAll('rooms');
  return transformRoomsFromDB(data);
}

async function saveRooms(data: any[]) {
  if (data.length === 0) return;
  const dbData = data.map((room: any) => ({
    custom_id: room.id,
    name: room.name,
    capacity: room.capacity,
    is_lab: Boolean(room.isLab),
  }));
  await insertMany('rooms', dbData);
}

export async function GET() {
  try {
    const data = await getRooms();
    return NextResponse.json(data);
  } catch (error) {
    console.error('Failed to fetch rooms:', error);
    return NextResponse.json({ error: 'Failed to fetch rooms data' }, { status: 500 });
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

    const convertToBoolean = (value: any): boolean => {
      if (typeof value === 'boolean') return value;
      if (typeof value === 'string') {
        const lower = value.toLowerCase().trim();
        return lower === 'true' || lower === '1' || lower === 'yes';
      }
      return Boolean(value);
    };

    const validatedData = data
      .map((item) => {
        const parsed = RoomSchema.safeParse({
          ...item,
          capacity: Number(item.capacity) || 0,
          isLab: convertToBoolean(item.isLab),
        });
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

    await saveRooms(validatedData);
    return NextResponse.json({ success: true, importedCount: validatedData.length, data: validatedData });
  } catch (error) {
    console.error('Error updating rooms:', error);
    return NextResponse.json({ error: 'Failed to update rooms data' }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const roomId = searchParams.get('roomId');

    if (!roomId) {
      return NextResponse.json({ error: 'Room ID is required' }, { status: 400 });
    }

    const deleted = await deleteOne('rooms', roomId);
    if (!deleted) {
      return NextResponse.json({ error: 'Room not found' }, { status: 404 });
    }

    return NextResponse.json({ message: 'Room deleted successfully' });
  } catch (error) {
    console.error('Failed to delete room:', error);
    return NextResponse.json({ error: 'Failed to delete room' }, { status: 500 });
  }
}
