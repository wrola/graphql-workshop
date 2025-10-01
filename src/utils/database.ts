import fs from 'fs/promises';
import path from 'path';
import { open, type Database } from 'sqlite';
import sqlite3 from 'sqlite3';

export type SqliteDatabase = Database<sqlite3.Database, sqlite3.Statement>;

let dbPromise: Promise<SqliteDatabase> | null = null;

const defaultDatabasePath = process.env.DATABASE_PATH ?? './data/app.db';

async function ensureDirectoryExists(filePath: string): Promise<void> {
  const directory = path.dirname(filePath);
  await fs.mkdir(directory, { recursive: true });
}

export async function getDatabase(databasePath = defaultDatabasePath): Promise<SqliteDatabase> {
  if (!dbPromise) {
    const resolvedPath = path.resolve(databasePath);
    await ensureDirectoryExists(resolvedPath);
    dbPromise = open({ filename: resolvedPath, driver: sqlite3.Database });
  }

  return dbPromise;
}

export async function closeDatabase(): Promise<void> {
  if (!dbPromise) {
    return;
  }

  const db = await dbPromise;
  await db.close();
  dbPromise = null;
}
