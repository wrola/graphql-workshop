import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { createTestServer, executeGraphQL, type TestServerSetup } from '../../utils/testServer.js';

describe('addMovieFromOmdb mutation (integration)', () => {
  let testSetup: TestServerSetup;

  beforeEach(async () => {
    testSetup = await createTestServer({
      mockOmdbResponses: {
        tt0133093: {
          imdbID: 'tt0133093',
          Title: 'The Matrix',
          Year: '1999',
          Director: 'Lana Wachowski, Lilly Wachowski',
          Poster: 'https://example.com/matrix.jpg',
          Plot: 'A computer hacker learns from mysterious rebels...',
          Response: 'True',
        },
        tt9999999: {
          Response: 'False',
          Error: 'Incorrect IMDb ID.',
        },
      },
    });
  });

  afterEach(async () => {
    await testSetup.cleanup();
  });

  it('should fetch from OMDb and save movie through GraphQL', async () => {
    const response = await executeGraphQL(
      testSetup.server,
      testSetup.dataSources,
      `
        mutation AddMovieFromOmdb($imdbId: ID!) {
          addMovieFromOmdb(imdbId: $imdbId) {
            id
            title
            releaseYear
            director
            imdbId
            posterUrl
            plot
          }
        }
      `,
      { imdbId: 'tt0133093' },
    );

    expect(response.body.kind).toBe('single');
    if (response.body.kind === 'single') {
      expect(response.body.singleResult.errors).toBeUndefined();
      const movie = response.body.singleResult.data?.addMovieFromOmdb as any;
      expect(movie).toMatchObject({
        title: 'The Matrix',
        releaseYear: 1999,
        director: 'Lana Wachowski, Lilly Wachowski',
        imdbId: 'tt0133093',
        posterUrl: 'https://example.com/matrix.jpg',
      });
      expect(movie.id).toBeDefined();
    }
  });

  it('should verify movie is persisted in database', async () => {
    // First, add movie from OMDb
    await executeGraphQL(
      testSetup.server,
      testSetup.dataSources,
      `
        mutation AddMovieFromOmdb($imdbId: ID!) {
          addMovieFromOmdb(imdbId: $imdbId) {
            id
          }
        }
      `,
      { imdbId: 'tt0133093' },
    );

    // Then verify it exists in local database
    const queryResponse = await executeGraphQL(
      testSetup.server,
      testSetup.dataSources,
      `
        query {
          localMovies {
            title
            imdbId
          }
        }
      `,
    );

    expect(queryResponse.body.kind).toBe('single');
    if (queryResponse.body.kind === 'single') {
      expect(queryResponse.body.singleResult.errors).toBeUndefined();
      const movies = queryResponse.body.singleResult.data?.localMovies as any;
      expect(movies).toHaveLength(1);
      expect(movies[0].title).toBe('The Matrix');
      expect(movies[0].imdbId).toBe('tt0133093');
    }
  });

  it('should return validation error for invalid IMDb ID format', async () => {
    const response = await executeGraphQL(
      testSetup.server,
      testSetup.dataSources,
      `
        mutation AddMovieFromOmdb($imdbId: ID!) {
          addMovieFromOmdb(imdbId: $imdbId) {
            id
            title
          }
        }
      `,
      { imdbId: 'invalid123' },
    );

    expect(response.body.kind).toBe('single');
    if (response.body.kind === 'single') {
      expect(response.body.singleResult.errors).toBeDefined();
      expect(response.body.singleResult.errors?.[0].message).toContain('Invalid IMDb ID format');
    }
  });

  it('should return NotFoundError when OMDb returns no results', async () => {
    const response = await executeGraphQL(
      testSetup.server,
      testSetup.dataSources,
      `
        mutation AddMovieFromOmdb($imdbId: ID!) {
          addMovieFromOmdb(imdbId: $imdbId) {
            id
            title
          }
        }
      `,
      { imdbId: 'tt9999999' },
    );

    expect(response.body.kind).toBe('single');
    if (response.body.kind === 'single') {
      expect(response.body.singleResult.errors).toBeDefined();
      expect(response.body.singleResult.errors?.[0].message).toContain('OMDb movie not found');
      expect(response.body.singleResult.errors?.[0].extensions?.code).toBe('NOT_FOUND');
    }
  });

  it('should require imdbId argument', async () => {
    const response = await executeGraphQL(
      testSetup.server,
      testSetup.dataSources,
      `
        mutation {
          addMovieFromOmdb {
            id
            title
          }
        }
      `,
    );

    expect(response.body.kind).toBe('single');
    if (response.body.kind === 'single') {
      expect(response.body.singleResult.errors).toBeDefined();
      expect(response.body.singleResult.errors?.[0].message).toContain('imdbId');
    }
  });
});
