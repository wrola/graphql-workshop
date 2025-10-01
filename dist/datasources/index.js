import { getOmdbClient } from '../clients/index.js';
import { getDatabase } from '../utils/database.js';
import { OmdbDataSource } from './omdbDataSource.js';
import { SqliteMoviesDataSource } from './sqliteMoviesDataSource.js';
let cachedDataSources = null;
export async function createDataSources() {
    if (!cachedDataSources) {
        const db = await getDatabase();
        const movies = await SqliteMoviesDataSource.create(db);
        const omdbClient = getOmdbClient();
        const omdb = new OmdbDataSource(omdbClient);
        cachedDataSources = { movies, omdb };
    }
    return cachedDataSources;
}
