import { NextRequest, NextResponse } from 'next/server';
import { query, resolveSqliteDbPath } from '@/server/sqlite';

export async function GET(_request: NextRequest) {
  try {
    const result = await query<{ current_time: string; version: string }>(
      "SELECT datetime('now') as current_time, sqlite_version() as version"
    );

    if (result.length > 0) {
      return NextResponse.json(
        {
          success: true,
          message: 'SQLite database connection successful!',
          data: {
            current_time: result[0].current_time,
            database_version: `SQLite ${result[0].version}`,
            database_path: resolveSqliteDbPath(),
            connection_status: 'Connected to SQLite',
          },
        },
        { status: 200 }
      );
    }

    return NextResponse.json(
      { success: false, message: 'Connection established but no data returned', error: 'Empty result set' },
      { status: 500 }
    );
  } catch (error: any) {
    console.error('SQLite connection error:', error);
    return NextResponse.json(
      {
        success: false,
        message: 'Failed to connect to SQLite database',
        error: error.message || 'Unknown error',
      },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { test } = body;

    switch (test) {
      case 'create_table':
        await query(`
          CREATE TABLE IF NOT EXISTS test_connection (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            message TEXT NOT NULL,
            created_at TEXT DEFAULT CURRENT_TIMESTAMP
          )
        `);
        return NextResponse.json({ success: true, message: 'Test table created successfully' });

      case 'insert_data': {
        const insertResult = await query(
          'INSERT INTO test_connection (message) VALUES (?) RETURNING *',
          [`Test connection at ${new Date().toISOString()}`]
        );
        return NextResponse.json({
          success: true,
          message: 'Test data inserted successfully',
          data: insertResult[0],
        });
      }

      case 'query_data': {
        const queryResult = await query(
          'SELECT * FROM test_connection ORDER BY created_at DESC LIMIT 5'
        );
        return NextResponse.json({
          success: true,
          message: 'Test data retrieved successfully',
          data: queryResult,
        });
      }

      case 'cleanup':
        await query('DROP TABLE IF EXISTS test_connection');
        return NextResponse.json({ success: true, message: 'Test table cleaned up successfully' });

      default:
        return NextResponse.json(
          { success: false, message: 'Invalid test type. Use: create_table, insert_data, query_data, or cleanup' },
          { status: 400 }
        );
    }
  } catch (error: any) {
    console.error('SQLite test operation error:', error);
    return NextResponse.json(
      { success: false, message: 'Test operation failed', error: error.message || 'Unknown error' },
      { status: 500 }
    );
  }
}
