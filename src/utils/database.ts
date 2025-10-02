import fs from 'fs/promises';
import path from 'path';
import { open, type Database } from 'sqlite';
import sqlite3 from 'sqlite3';

export type SqliteDatabase = Database<sqlite3.Database, sqlite3.Statement>;

const defaultDatabasePath = process.env.DATABASE_PATH ?? './data/app.db';

async function ensureDirectoryExists(filePath: string): Promise<void> {
  const directory = path.dirname(filePath);
  await fs.mkdir(directory, { recursive: true });
}

export async function createDatabase(databasePath: string = defaultDatabasePath): Promise<SqliteDatabase> {
  // Handle in-memory database (no file system operations needed)
  if (databasePath === ':memory:') {
    return open({ filename: ':memory:', driver: sqlite3.Database });
  }

  // For file-based databases, ensure directory exists
  const resolvedPath = path.resolve(databasePath);
  await ensureDirectoryExists(resolvedPath);
  return open({ filename: resolvedPath, driver: sqlite3.Database });
}

export async function closeDatabase(db: SqliteDatabase): Promise<void> {
  await db.close();
}
