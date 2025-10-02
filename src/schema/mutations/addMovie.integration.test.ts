import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { createTestServer, executeGraphQL, type TestServerSetup } from '../../utils/testServer.js';

describe('addMovie mutation (integration)', () => {
  let testSetup: TestServerSetup;

  beforeEach(async () => {
    testSetup = await createTestServer();
  });

  afterEach(async () => {
    await testSetup.cleanup();
  });

  it('should add movie with all fields through GraphQL', async () => {
    const response = await executeGraphQL(
      testSetup.server,
      testSetup.dataSources,
      `
        mutation AddMovie($input: AddMovieInput!) {
          addMovie(input: $input) {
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
      {
        input: {
          title: 'The Dark Knight',
          releaseYear: 2008,
          director: 'Christopher Nolan',
          imdbId: 'tt0468569',
          posterUrl: 'https://example.com/poster.jpg',
          plot: 'Batman faces the Joker...',
        },
      },
    );

    expect(response.body.kind).toBe('single');
    if (response.body.kind === 'single') {
      expect(response.body.singleResult.errors).toBeUndefined();
      const movie = response.body.singleResult.data?.addMovie as any;
      expect(movie).toMatchObject({
        title: 'The Dark Knight',
        releaseYear: 2008,
        director: 'Christopher Nolan',
        imdbId: 'tt0468569',
      });
      expect(movie.id).toBeDefined();
    }
  });

  it('should add movie with only required fields', async () => {
    const response = await executeGraphQL(
      testSetup.server,
      testSetup.dataSources,
      `
        mutation AddMovie($input: AddMovieInput!) {
          addMovie(input: $input) {
            id
            title
            releaseYear
          }
        }
      `,
      {
        input: {
          title: 'Minimal Movie',
        },
      },
    );

    expect(response.body.kind).toBe('single');
    if (response.body.kind === 'single') {
      expect(response.body.singleResult.errors).toBeUndefined();
      const movie = response.body.singleResult.data?.addMovie as any;
      expect(movie.title).toBe('Minimal Movie');
      expect(movie.releaseYear).toBeNull();
    }
  });

  it('should require title field (GraphQL validation)', async () => {
    const response = await executeGraphQL(
      testSetup.server,
      testSetup.dataSources,
      `
        mutation AddMovie($input: AddMovieInput!) {
          addMovie(input: $input) {
            id
            title
          }
        }
      `,
      {
        input: {
          releaseYear: 2024,
        },
      },
    );

    expect(response.body.kind).toBe('single');
    if (response.body.kind === 'single') {
      expect(response.body.singleResult.errors).toBeDefined();
      expect(response.body.singleResult.errors?.[0].message).toContain('title');
    }
  });

  it('should validate field types (GraphQL validation)', async () => {
    const response = await executeGraphQL(
      testSetup.server,
      testSetup.dataSources,
      `
        mutation AddMovie($input: AddMovieInput!) {
          addMovie(input: $input) {
            id
            title
          }
        }
      `,
      {
        input: {
          title: 'Test Movie',
          releaseYear: 'invalid', // Should be Int
        },
      },
    );

    expect(response.body.kind).toBe('single');
    if (response.body.kind === 'single') {
      expect(response.body.singleResult.errors).toBeDefined();
    }
  });

  it('should return validation error for empty title', async () => {
    const response = await executeGraphQL(
      testSetup.server,
      testSetup.dataSources,
      `
        mutation AddMovie($input: AddMovieInput!) {
          addMovie(input: $input) {
            id
            title
          }
        }
      `,
      {
        input: {
          title: '',
        },
      },
    );

    expect(response.body.kind).toBe('single');
    if (response.body.kind === 'single') {
      expect(response.body.singleResult.errors).toBeDefined();
      expect(response.body.singleResult.errors?.[0].message).toContain('Title is required');
    }
  });

  it('should return validation error for invalid year', async () => {
    const response = await executeGraphQL(
      testSetup.server,
      testSetup.dataSources,
      `
        mutation AddMovie($input: AddMovieInput!) {
          addMovie(input: $input) {
            id
            title
          }
        }
      `,
      {
        input: {
          title: 'Test Movie',
          releaseYear: 1799,
        },
      },
    );

    expect(response.body.kind).toBe('single');
    if (response.body.kind === 'single') {
      expect(response.body.singleResult.errors).toBeDefined();
      expect(response.body.singleResult.errors?.[0].message).toContain('Year must be between 1800 and 2100');
    }
  });
});
