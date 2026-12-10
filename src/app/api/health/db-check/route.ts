import { NextResponse } from 'next/server';
import { query, resolveSqliteDbPath } from '@/server/sqlite';

export async function GET() {
  try {
    await query('SELECT 1 as test');
    return NextResponse.json({
      status: 'success',
      message: 'SQLite connection successful',
      provider: 'sqlite',
      database: resolveSqliteDbPath(),
    });
  } catch (error) {
    console.error('SQLite connection failed:', error);
    return NextResponse.json(
      { status: 'error', message: 'SQLite connection failed: ' + (error as Error).message },
      { status: 500 }
    );
  }
}
