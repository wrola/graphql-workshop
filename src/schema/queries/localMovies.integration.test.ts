import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { createTestServer, executeGraphQL, type TestServerSetup } from '../../utils/testServer.js';

describe('localMovies query (integration)', () => {
  let testSetup: TestServerSetup;

  beforeEach(async () => {
    testSetup = await createTestServer({
      seedData: [
        { title: 'The Matrix', releaseYear: 1999, director: 'Wachowski Brothers' },
        { title: 'Inception', releaseYear: 2010, director: 'Christopher Nolan' },
        { title: 'Interstellar', releaseYear: 2014, director: 'Christopher Nolan' },
      ],
    });
  });

  afterEach(async () => {
    await testSetup.cleanup();
  });

  it('should return all local movies through GraphQL', async () => {
    const response = await executeGraphQL(
      testSetup.server,
      testSetup.dataSources,
      `
        query {
          localMovies {
            id
            title
            releaseYear
            director
          }
        }
      `,
    );

    expect(response.body.kind).toBe('single');
    if (response.body.kind === 'single') {
      expect(response.body.singleResult.errors).toBeUndefined();
      const movies = response.body.singleResult.data?.localMovies as any;
      expect(movies).toHaveLength(3);
      expect(movies[0].title).toBe('Interstellar'); // Sorted by year desc
      expect(movies[1].title).toBe('Inception');
      expect(movies[2].title).toBe('The Matrix');
    }
  });

  it('should return empty array when no movies exist', async () => {
    // Create fresh server with no seed data
    await testSetup.cleanup();
    testSetup = await createTestServer();

    const response = await executeGraphQL(
      testSetup.server,
      testSetup.dataSources,
      `
        query {
          localMovies {
            id
            title
          }
        }
      `,
    );

    expect(response.body.kind).toBe('single');
    if (response.body.kind === 'single') {
      expect(response.body.singleResult.errors).toBeUndefined();
      expect(response.body.singleResult.data?.localMovies).toEqual([]);
    }
  });

  it('should support field selection (partial fields)', async () => {
    const response = await executeGraphQL(
      testSetup.server,
      testSetup.dataSources,
      `
        query {
          localMovies {
            title
          }
        }
      `,
    );

    expect(response.body.kind).toBe('single');
    if (response.body.kind === 'single') {
      expect(response.body.singleResult.errors).toBeUndefined();
      const movies = response.body.singleResult.data?.localMovies as any;
      expect(movies).toHaveLength(3);
      // Should only have title field
      expect(movies[0]).toHaveProperty('title');
      expect(movies[0]).not.toHaveProperty('id');
      expect(movies[0]).not.toHaveProperty('director');
    }
  });

  it('should handle GraphQL syntax errors', async () => {
    const response = await executeGraphQL(
      testSetup.server,
      testSetup.dataSources,
      `
        query {
          localMovies {
            title
            invalidField
          }
        }
      `,
    );

    expect(response.body.kind).toBe('single');
    if (response.body.kind === 'single') {
      expect(response.body.singleResult.errors).toBeDefined();
      expect(response.body.singleResult.errors?.[0].message).toContain('invalidField');
    }
  });
});
