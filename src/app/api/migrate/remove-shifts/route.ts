import { NextResponse } from 'next/server';
import { query } from '@/server/sqlite';

export async function POST() {
  try {
    const columns = await query<{ name: string }>('PRAGMA table_info(sections)');
    const hasShift = columns.some((c) => c.name === 'shift');

    if (hasShift) {
      await query('ALTER TABLE sections DROP COLUMN shift');
    }

    await query('UPDATE sections SET updated_at = CURRENT_TIMESTAMP WHERE id IS NOT NULL');

    return NextResponse.json({
      message: 'Migration completed successfully',
      status: 'Shift-based timing removed! All sections now use standard timing.',
    });
  } catch (error) {
    console.error('[Migration] Migration failed:', error);
    return NextResponse.json(
      {
        error: 'Migration failed',
        details: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    );
  }
}
