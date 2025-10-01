import { getOmdbClient } from '../clients/index.js';
import { getDatabase } from '../utils/database.js';
import { OmdbDataSource } from './omdbDataSource.js';
import { SqliteMoviesDataSource } from './sqliteMoviesDataSource.js';

export interface DataSources {
  movies: SqliteMoviesDataSource;
  omdb: OmdbDataSource;
}

let cachedDataSources: DataSources | null = null;

export async function createDataSources(): Promise<DataSources> {
  if (!cachedDataSources) {
    const db = await getDatabase();
    const movies = await SqliteMoviesDataSource.create(db);
    const omdbClient = getOmdbClient();
    const omdb = new OmdbDataSource(omdbClient);

    cachedDataSources = { movies, omdb };
  }

  return cachedDataSources;
}
