# Catalyst Setup Guide (SQLite)

This guide provides the steps to set up and run the Catalyst Academic Management System using the local SQLite database.

## 1. Environment Variables

The `.env` file in the root directory is configured for SQLite:

```env
DATABASE_URL=file:./data/catalyst.db
DB_PROVIDER=sqlite
SQLITE_DB_PATH=data/catalyst.db
JWT_SECRET=catalyst-local-sqlite-jwt-secret-key-2026
NEXTAUTH_URL=http://localhost:9002
```

## 2. Database Schema & Seeding

Initialize the SQLite database (`data/catalyst.db`) and seed initial data from `src/lib/*.json`:

```bash
npm run db:setup
```

To reset and re-seed all tables from scratch:

```bash
npm run db:reset
```

The schema is also automatically initialized if missing when the application starts.

### Tables Created
- `users` (local authentication with bcrypt password hashes)
- `departments`
- `labs`
- `programs`
- `sections`
- `courses`
- `students`
- `teachers`
- `rooms`
- `timetables`
- `change_requests`

## 3. Inspecting with SQLite CLI

SQLite CLI is installed at `D:\sqlite\sqlite3.exe`:

```powershell
D:\sqlite\sqlite3.exe data\catalyst.db ".tables"
```

## 4. Local Execution

1. Install dependencies: `npm install`
2. Initialize database: `npm run db:setup`
3. Run development server: `npm run dev`
4. Access app: `http://localhost:9002`
