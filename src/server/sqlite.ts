import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);

type SQLiteDatabaseSync = {
  exec(sql: string): void;
  prepare(sql: string): {
    all(...params: unknown[]): Record<string, unknown>[];
    get(...params: unknown[]): Record<string, unknown> | undefined;
    run(...params: unknown[]): { changes: number | bigint; lastInsertRowid: number | bigint };
  };
  close(): void;
};

const ALLOWED_TABLES = new Set([
  'users',
  'departments',
  'labs',
  'programs',
  'sections',
  'courses',
  'students',
  'teachers',
  'rooms',
  'timetables',
  'change_requests',
  'test_connection',
]);

const SCHEMA_SQL = `
CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  custom_id TEXT UNIQUE NOT NULL,
  username TEXT UNIQUE NOT NULL,
  password TEXT NOT NULL,
  name TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'student' CHECK (role IN ('admin', 'teacher', 'student')),
  email TEXT,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS departments (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  custom_id TEXT UNIQUE NOT NULL,
  code TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  is_active INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS labs (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  custom_id TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  lab_code TEXT UNIQUE NOT NULL,
  department_code TEXT NOT NULL,
  capacity INTEGER NOT NULL DEFAULT 30,
  equipment TEXT NOT NULL DEFAULT '[]',
  lab_incharge TEXT,
  is_active INTEGER NOT NULL DEFAULT 1,
  location TEXT NOT NULL DEFAULT '',
  description TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS programs (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  custom_id TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  code TEXT UNIQUE NOT NULL,
  total_semesters INTEGER NOT NULL DEFAULT 8,
  description TEXT NOT NULL DEFAULT '',
  is_nep INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS sections (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  custom_id TEXT UNIQUE NOT NULL,
  program_id TEXT NOT NULL,
  semester INTEGER NOT NULL DEFAULT 1,
  section_name TEXT NOT NULL,
  max_students INTEGER NOT NULL DEFAULT 60,
  current_enrollment INTEGER NOT NULL DEFAULT 0,
  is_active INTEGER NOT NULL DEFAULT 1,
  room_preference TEXT,
  academic_year TEXT NOT NULL DEFAULT '2024-25',
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS courses (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  custom_id TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  department TEXT NOT NULL DEFAULT 'CSE',
  credits INTEGER NOT NULL DEFAULT 3,
  classes_per_week INTEGER NOT NULL DEFAULT 3,
  is_lab INTEGER NOT NULL DEFAULT 0,
  semester INTEGER NOT NULL DEFAULT 1,
  program_id TEXT NOT NULL DEFAULT 'BTCSE',
  is_nep INTEGER NOT NULL DEFAULT 0,
  nep_course_type TEXT,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS students (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  custom_id TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  student_id TEXT UNIQUE,
  program_id TEXT NOT NULL DEFAULT 'BTCSE',
  current_semester INTEGER NOT NULL DEFAULT 1,
  section_id TEXT,
  electives TEXT NOT NULL DEFAULT '[]',
  credits INTEGER NOT NULL DEFAULT 0,
  enrolled_courses TEXT NOT NULL DEFAULT '[]',
  department TEXT NOT NULL DEFAULT 'CSE',
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS teachers (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  custom_id TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  teacher_id TEXT UNIQUE,
  subjects TEXT NOT NULL DEFAULT '[]',
  availability TEXT NOT NULL DEFAULT '{}',
  department TEXT NOT NULL DEFAULT 'CSE',
  designation TEXT NOT NULL DEFAULT 'Assistant Professor',
  qualification TEXT,
  working_hours TEXT,
  departmental_role TEXT NOT NULL DEFAULT 'Teacher',
  departmental_permissions TEXT NOT NULL DEFAULT '{}',
  is_active INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS rooms (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  custom_id TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  capacity INTEGER NOT NULL DEFAULT 60,
  is_lab INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS timetables (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  custom_id TEXT UNIQUE NOT NULL,
  day TEXT NOT NULL DEFAULT 'Monday',
  day_of_week INTEGER NOT NULL DEFAULT 1,
  time_start TEXT NOT NULL DEFAULT '09:30',
  time_end TEXT NOT NULL DEFAULT '10:30',
  course_id TEXT NOT NULL,
  teacher_id TEXT NOT NULL,
  room_id TEXT NOT NULL,
  semester INTEGER NOT NULL DEFAULT 1,
  program_id TEXT NOT NULL DEFAULT 'BTCSE',
  section TEXT NOT NULL DEFAULT 'A',
  section_id TEXT,
  academic_year TEXT NOT NULL DEFAULT '2024-25',
  is_active INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS change_requests (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  custom_id TEXT UNIQUE NOT NULL,
  requester_id TEXT NOT NULL,
  requester_name TEXT NOT NULL,
  slot_id TEXT NOT NULL,
  request_details TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_users_username ON users(username);
CREATE INDEX IF NOT EXISTS idx_departments_code ON departments(code);
CREATE INDEX IF NOT EXISTS idx_programs_code ON programs(code);
CREATE INDEX IF NOT EXISTS idx_students_student_id ON students(student_id);
CREATE INDEX IF NOT EXISTS idx_teachers_teacher_id ON teachers(teacher_id);
CREATE INDEX IF NOT EXISTS idx_timetables_course ON timetables(course_id);
CREATE INDEX IF NOT EXISTS idx_timetables_teacher ON timetables(teacher_id);
CREATE INDEX IF NOT EXISTS idx_timetables_room ON timetables(room_id);
`;

const globalForSqlite = globalThis as unknown as {
  __catalystSqliteDb?: SQLiteDatabaseSync;
  __catalystSqlitePath?: string;
};

export function resolveSqliteDbPath(): string {
  const configured =
    process.env.SQLITE_DB_PATH?.trim() ||
    process.env.DATABASE_URL?.trim();

  if (configured) {
    const clean = configured.startsWith('file:') ? configured.slice(5) : configured;
    if (clean === ':memory:') return clean;
    return path.isAbsolute(clean) ? clean : path.resolve(process.cwd(), clean);
  }

  return path.join(process.cwd(), 'data', 'catalyst.db');
}

function assertValidTable(tableName: string): string {
  if (!ALLOWED_TABLES.has(tableName)) {
    throw new Error(`Invalid table name: ${tableName}`);
  }
  return tableName;
}

function assertValidIdentifier(name: string): string {
  if (!/^[a-zA-Z_][a-zA-Z0-9_]*$/.test(name)) {
    throw new Error(`Invalid column identifier: ${name}`);
  }
  return name;
}

export function toSqliteParam(value: unknown): string | number | bigint | Uint8Array | null {
  if (value === undefined || value === null) return null;
  if (typeof value === 'boolean') return value ? 1 : 0;
  if (typeof value === 'number') return Number.isFinite(value) ? value : null;
  if (typeof value === 'bigint' || typeof value === 'string' || value instanceof Uint8Array) {
    return value;
  }
  if (value instanceof Date) return value.toISOString();
  return JSON.stringify(value);
}

function normalizeRow<T = Record<string, any>>(row: Record<string, unknown> | undefined): T | null {
  if (!row) return null;
  return { ...row } as T;
}

function normalizeRows<T = Record<string, any>>(rows: Record<string, unknown>[]): T[] {
  return rows.map((row) => ({ ...row }) as T);
}

export function getDb(): SQLiteDatabaseSync {
  const dbPath = resolveSqliteDbPath();

  if (globalForSqlite.__catalystSqliteDb && globalForSqlite.__catalystSqlitePath === dbPath) {
    return globalForSqlite.__catalystSqliteDb;
  }

  if (dbPath !== ':memory:') {
    fs.mkdirSync(path.dirname(dbPath), { recursive: true });
  }

  const { DatabaseSync } = require('node:sqlite') as {
    DatabaseSync: new (location: string) => SQLiteDatabaseSync;
  };

  const db = new DatabaseSync(dbPath);
  db.exec('PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON; PRAGMA busy_timeout = 5000;');
  db.exec(SCHEMA_SQL);

  globalForSqlite.__catalystSqliteDb = db;
  globalForSqlite.__catalystSqlitePath = dbPath;

  return db;
}

export function initializeSchema(): void {
  getDb();
}

/**
 * Converts PostgreSQL-style $1, $2 placeholders to SQLite ? placeholders,
 * duplicating bound parameters if an index is referenced multiple times.
 */
function preparePlaceholders(sql: string, params: unknown[] = []): { sql: string; params: unknown[] } {
  if (!params.length || !/\$\d+/.test(sql)) {
    return { sql, params: params.map(toSqliteParam) };
  }

  const reorderedParams: unknown[] = [];
  const convertedSql = sql.replace(/\$(\d+)/g, (_match, group) => {
    const idx = Number(group) - 1;
    reorderedParams.push(toSqliteParam(params[idx]));
    return '?';
  });

  return { sql: convertedSql, params: reorderedParams };
}

function shouldReturnRows(sql: string): boolean {
  const trimmed = sql.trim().toUpperCase();
  return (
    trimmed.startsWith('SELECT') ||
    trimmed.startsWith('PRAGMA') ||
    trimmed.startsWith('WITH') ||
    /\bRETURNING\b/i.test(sql)
  );
}

export async function query<T = Record<string, any>>(text: string, params?: unknown[]): Promise<T[]> {
  const db = getDb();
  const { sql, params: bound } = preparePlaceholders(text, params);
  const stmt = db.prepare(sql);

  if (shouldReturnRows(sql)) {
    return normalizeRows<T>(stmt.all(...bound));
  }

  stmt.run(...bound);
  return [];
}

export async function getAll<T = Record<string, any>>(tableName: string): Promise<T[]> {
  const safeTable = assertValidTable(tableName);
  return query<T>(`SELECT * FROM ${safeTable} ORDER BY id`);
}

export async function find<T = Record<string, any>>(
  tableName: string,
  conditions?: { where?: string; params?: unknown[] }
): Promise<T[]> {
  const safeTable = assertValidTable(tableName);
  let sql = `SELECT * FROM ${safeTable}`;
  if (conditions?.where) {
    sql += ` WHERE ${conditions.where}`;
  }
  sql += ' ORDER BY id';
  return query<T>(sql, conditions?.params);
}

export async function findByCustomId<T = Record<string, any>>(
  tableName: string,
  customId: string
): Promise<T | null> {
  const safeTable = assertValidTable(tableName);
  const db = getDb();
  const row = db.prepare(`SELECT * FROM ${safeTable} WHERE custom_id = ?`).get(customId);
  return normalizeRow<T>(row);
}

export async function insert<T = Record<string, any>>(
  tableName: string,
  data: Record<string, unknown>
): Promise<T | null> {
  const safeTable = assertValidTable(tableName);
  const keys = Object.keys(data).filter((k) => data[k] !== undefined).map(assertValidIdentifier);
  if (keys.length === 0) {
    throw new Error(`Cannot insert empty record into ${safeTable}`);
  }

  const columns = keys.join(', ');
  const placeholders = keys.map(() => '?').join(', ');
  const values = keys.map((k) => toSqliteParam(data[k]));

  const db = getDb();
  const row = db
    .prepare(`INSERT INTO ${safeTable} (${columns}) VALUES (${placeholders}) RETURNING *`)
    .get(...values);
  return normalizeRow<T>(row);
}

export async function insertMany<T = Record<string, any>>(
  tableName: string,
  data: Record<string, unknown>[]
): Promise<T[]> {
  const safeTable = assertValidTable(tableName);
  if (!data || data.length === 0) return [];

  const db = getDb();
  const results: T[] = [];

  db.exec('BEGIN');
  try {
    for (const item of data) {
      const keys = Object.keys(item).filter((k) => item[k] !== undefined).map(assertValidIdentifier);
      if (keys.length === 0) continue;

      const columns = keys.join(', ');
      const placeholders = keys.map(() => '?').join(', ');
      const values = keys.map((k) => toSqliteParam(item[k]));

      const updateColumns = keys
        .filter((k) => k !== 'custom_id')
        .map((k) => `${k} = excluded.${k}`);
      updateColumns.push('updated_at = CURRENT_TIMESTAMP');

      const sql = keys.includes('custom_id')
        ? `INSERT INTO ${safeTable} (${columns}) VALUES (${placeholders}) ON CONFLICT(custom_id) DO UPDATE SET ${updateColumns.join(', ')} RETURNING *`
        : `INSERT INTO ${safeTable} (${columns}) VALUES (${placeholders}) RETURNING *`;

      const row = db.prepare(sql).get(...values);
      const normalized = normalizeRow<T>(row);
      if (normalized) results.push(normalized);
    }
    db.exec('COMMIT');
  } catch (error) {
    db.exec('ROLLBACK');
    throw error;
  }

  return results;
}

export async function replaceAll<T = Record<string, any>>(
  tableName: string,
  data: Record<string, unknown>[]
): Promise<T[]> {
  const safeTable = assertValidTable(tableName);
  const db = getDb();
  const results: T[] = [];

  db.exec('BEGIN');
  try {
    db.prepare(`DELETE FROM ${safeTable}`).run();
    for (const item of data) {
      const keys = Object.keys(item).filter((k) => item[k] !== undefined).map(assertValidIdentifier);
      if (keys.length === 0) continue;

      const columns = keys.join(', ');
      const placeholders = keys.map(() => '?').join(', ');
      const values = keys.map((k) => toSqliteParam(item[k]));
      const row = db
        .prepare(`INSERT INTO ${safeTable} (${columns}) VALUES (${placeholders}) RETURNING *`)
        .get(...values);
      const normalized = normalizeRow<T>(row);
      if (normalized) results.push(normalized);
    }
    db.exec('COMMIT');
  } catch (error) {
    db.exec('ROLLBACK');
    throw error;
  }

  return results;
}

export async function update<T = Record<string, any>>(
  tableName: string,
  id: string,
  data: Record<string, unknown>
): Promise<T | null> {
  const safeTable = assertValidTable(tableName);
  const keys = Object.keys(data)
    .filter((k) => data[k] !== undefined && k !== 'id')
    .map(assertValidIdentifier);

  if (keys.length === 0) {
    return findByCustomId<T>(safeTable, id);
  }

  const setClauses = keys.map((k) => `${k} = ?`);
  setClauses.push('updated_at = CURRENT_TIMESTAMP');
  const values = [...keys.map((k) => toSqliteParam(data[k])), id];

  const db = getDb();
  const row = db
    .prepare(`UPDATE ${safeTable} SET ${setClauses.join(', ')} WHERE custom_id = ? RETURNING *`)
    .get(...values);
  return normalizeRow<T>(row);
}

export async function deleteOne(tableName: string, id: string): Promise<boolean> {
  const safeTable = assertValidTable(tableName);
  const db = getDb();
  const result = db.prepare(`DELETE FROM ${safeTable} WHERE custom_id = ?`).run(id);
  return Number(result.changes) > 0;
}

export function parseJsonField<T>(value: unknown, fallback: T): T {
  if (value === null || value === undefined) return fallback;
  if (typeof value !== 'string') return value as T;
  if (value.trim() === '') return fallback;
  try {
    return JSON.parse(value) as T;
  } catch {
    return fallback;
  }
}

export function collections() {
  return {
    students: {
      find: () => ({ data: getAll('students'), error: null }),
      insertMany: (data: Record<string, unknown>[]) => ({ data: insertMany('students', data), error: null }),
      deleteMany: () => query('DELETE FROM students'),
    },
    teachers: {
      find: () => ({ data: getAll('teachers'), error: null }),
      insertMany: (data: Record<string, unknown>[]) => ({ data: insertMany('teachers', data), error: null }),
      deleteMany: () => query('DELETE FROM teachers'),
    },
    courses: {
      find: () => ({ data: getAll('courses'), error: null }),
      insertMany: (data: Record<string, unknown>[]) => ({ data: insertMany('courses', data), error: null }),
      deleteMany: () => query('DELETE FROM courses'),
    },
    rooms: {
      find: () => ({ data: getAll('rooms'), error: null }),
      insertMany: (data: Record<string, unknown>[]) => ({ data: insertMany('rooms', data), error: null }),
      deleteMany: () => query('DELETE FROM rooms'),
    },
    timetables: {
      find: () => ({ data: getAll('timetables'), error: null }),
      insertMany: (data: Record<string, unknown>[]) => ({ data: insertMany('timetables', data), error: null }),
      deleteMany: () => query('DELETE FROM timetables'),
    },
    sections: {
      find: () => ({ data: getAll('sections'), error: null }),
      insertMany: (data: Record<string, unknown>[]) => ({ data: insertMany('sections', data), error: null }),
      deleteMany: () => query('DELETE FROM sections'),
    },
  };
}

