import type { HttpClient } from '../clients/httpClient.js';
import { createOmdbClient } from '../clients/index.js';
import type { SqliteDatabase } from '../utils/database.js';
import { createDatabase } from '../utils/database.js';
import { OmdbDataSource } from './omdbDataSource.js';
import { SqliteMoviesDataSource } from './sqliteMoviesDataSource.js';

export interface DataSources {
  movies: SqliteMoviesDataSource;
  omdb: OmdbDataSource;
}

export interface CreateDataSourcesOptions {
  db?: SqliteDatabase;
  omdbClient?: HttpClient;
  databasePath?: string;
  omdbApiKey?: string;
}

export async function createDataSources(options: CreateDataSourcesOptions = {}): Promise<DataSources> {
  const db = options.db ?? (await createDatabase(options.databasePath));
  const movies = await SqliteMoviesDataSource.create(db);

  const omdbClient = options.omdbClient ?? createOmdbClient(options.omdbApiKey);
  const omdb = new OmdbDataSource(omdbClient);

  return { movies, omdb };
}
