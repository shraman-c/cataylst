import dotenv from 'dotenv';
import { initializeSchema, resolveSqliteDbPath } from './src/server/sqlite';
import { seedDatabase } from './src/server/seed';

dotenv.config({ path: '.env.local' });
dotenv.config();

async function setupSchema() {
  const force = process.argv.includes('--force');
  const dbPath = resolveSqliteDbPath();

  console.log(`Setting up Catalyst SQLite database at: ${dbPath}`);

  try {
    initializeSchema();
    console.log('SQLite schema created/verified.');

    const seededCounts = await seedDatabase({ force });
    console.log('Seed summary:', seededCounts);
    console.log('Catalyst SQLite database is ready to use.');
  } catch (error) {
    console.error('Error setting up SQLite database:', error);
    process.exitCode = 1;
  }
}

setupSchema();
