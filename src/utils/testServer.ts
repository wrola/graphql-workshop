import { ApolloServer } from '@apollo/server';
import { randomUUID } from 'crypto';
import { open, type Database } from 'sqlite';
import sqlite3 from 'sqlite3';
import { vi } from 'vitest';
import type { HttpClient } from '../clients/httpClient.js';
import { createDataSources, type DataSources } from '../datasources/index.js';
import { resolvers, typeDefs } from '../schema/index.js';
import type { AuthenticatedUser } from '../types/auth.js';
import type { ApolloContext } from '../types/context.js';
import type { LocalMovieInput } from '../types/movies.js';
import type { SqliteDatabase } from './database.js';
import { logger } from './logger.js';

export interface TestServerOptions {
  mockOmdbResponses?: Record<string, any>;
  seedData?: LocalMovieInput[];
}

export interface TestServerSetup {
  server: ApolloServer<ApolloContext>;
  db: SqliteDatabase;
  dataSources: DataSources;
  mockOmdbClient: HttpClient;
  cleanup: () => Promise<void>;
}

export async function createTestServer(options: TestServerOptions = {}): Promise<TestServerSetup> {
  // Create in-memory database
  const db: Database<sqlite3.Database, sqlite3.Statement> = await open({
    filename: ':memory:',
    driver: sqlite3.Database,
  });

  // Create mock HTTP client for OMDb
  const mockOmdbClient = {
    get: vi.fn(async (path: string, opts?: any) => {
      const query = opts?.query || {};

      // Mock responses based on query parameters
      if (options.mockOmdbResponses) {
        // Check for IMDb ID lookup
        if (query.i) {
          return options.mockOmdbResponses[query.i] || { Response: 'False', Error: 'Movie not found!' };
        }

        // Check for title search
        if (query.s) {
          const searchKey = `search:${query.s}`;
          return options.mockOmdbResponses[searchKey] || {
            Response: 'False',
            Error: 'Movie not found!',
          };
        }
      }

      // Default response
      return { Response: 'False', Error: 'Movie not found!' };
    }),
  } as unknown as HttpClient;

  // Create data sources with in-memory DB and mocked OMDb client
  const dataSources = await createDataSources({
    db,
    omdbClient: mockOmdbClient,
  });

  // Seed database if data provided
  if (options.seedData) {
    for (const movieData of options.seedData) {
      await dataSources.movies.addMovie(movieData);
    }
  }

  // Create Apollo Server
  const server = new ApolloServer<ApolloContext>({
    typeDefs,
    resolvers,
  });

  // Start the server (required for executeOperation)
  await server.start();

  // Cleanup function
  const cleanup = async (): Promise<void> => {
    // Stop Apollo Server
    await server.stop();

    // Close database connection
    await db.close();

    // Clear all mock call history
    vi.clearAllMocks();
  };

  return {
    server,
    db,
    dataSources,
    mockOmdbClient,
    cleanup,
  };
}

// Helper to execute GraphQL operation with context
export async function executeGraphQL(
  server: ApolloServer<ApolloContext>,
  dataSources: DataSources,
  query: string,
  variables?: Record<string, any>,
  user?: AuthenticatedUser | null,
) {
  const requestId = randomUUID();
  const requestLogger = logger.child({ requestId });

  return server.executeOperation(
    { query, variables },
    {
      contextValue: {
        dataSources,
        requestId,
        logger: requestLogger,
        user: user ?? null,
      },
    },
  );
}
