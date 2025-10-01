import fs from 'fs/promises';
import path from 'path';
import { open } from 'sqlite';
import sqlite3 from 'sqlite3';
let dbPromise = null;
const defaultDatabasePath = process.env.DATABASE_PATH ?? './data/app.db';
async function ensureDirectoryExists(filePath) {
    const directory = path.dirname(filePath);
    await fs.mkdir(directory, { recursive: true });
}
export async function getDatabase(databasePath = defaultDatabasePath) {
    if (!dbPromise) {
        const resolvedPath = path.resolve(databasePath);
        await ensureDirectoryExists(resolvedPath);
        dbPromise = open({ filename: resolvedPath, driver: sqlite3.Database });
    }
    return dbPromise;
}
export async function closeDatabase() {
    if (!dbPromise) {
        return;
    }
    const db = await dbPromise;
    await db.close();
    dbPromise = null;
}
