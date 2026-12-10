import { NextRequest, NextResponse } from 'next/server';
import { getAll } from '@/server/sqlite';

export async function GET(_req: NextRequest) {
  try {
    const departmentData = await getAll('departments');
    const labsData = await getAll('labs');
    const roomsData = await getAll('rooms');

    return NextResponse.json({
      success: true,
      message: 'SQLite database integration test successful',
      data: {
        departments: departmentData.length,
        labs: labsData.length,
        rooms: roomsData.length,
      },
    });
  } catch (error) {
    console.error('Database test error:', error);
    return NextResponse.json(
      {
        error: 'Database test failed',
        details: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    );
  }
}
