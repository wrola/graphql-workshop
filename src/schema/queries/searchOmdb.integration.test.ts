import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { createTestServer, executeGraphQL, type TestServerSetup } from '../../utils/testServer.js';

describe('searchOmdb query (integration)', () => {
  let testSetup: TestServerSetup;

  beforeEach(async () => {
    testSetup = await createTestServer({
      mockOmdbResponses: {
        'search:Matrix': {
          Search: [
            {
              imdbID: 'tt0133093',
              Title: 'The Matrix',
              Year: '1999',
              Type: 'movie',
              Poster: 'https://example.com/matrix.jpg',
            },
            {
              imdbID: 'tt0234215',
              Title: 'The Matrix Reloaded',
              Year: '2003',
              Type: 'movie',
            },
          ],
          totalResults: '2',
          Response: 'True',
        },
        'search:Nonexistent': {
          Response: 'False',
          Error: 'Movie not found!',
        },
      },
    });
  });

  afterEach(async () => {
    await testSetup.cleanup();
  });

  it('should search OMDb and return results through GraphQL', async () => {
    const response = await executeGraphQL(
      testSetup.server,
      testSetup.dataSources,
      `
        query SearchOmdb($title: String!) {
          searchOmdb(title: $title) {
            totalResults
            items {
              imdbId
              title
              year
              type
            }
            error
          }
        }
      `,
      { title: 'Matrix' },
    );

    expect(response.body.kind).toBe('single');
    if (response.body.kind === 'single') {
      expect(response.body.singleResult.errors).toBeUndefined();
      const result = response.body.singleResult.data?.searchOmdb as any;
      expect(result.totalResults).toBe(2);
      expect(result.items).toHaveLength(2);
      expect(result.items[0].title).toBe('The Matrix');
      expect(result.items[0].year).toBe(1999);
      expect(result.error).toBeNull();
    }
  });

  it('should handle empty search results', async () => {
    const response = await executeGraphQL(
      testSetup.server,
      testSetup.dataSources,
      `
        query SearchOmdb($title: String!) {
          searchOmdb(title: $title) {
            totalResults
            items {
              title
            }
            error
          }
        }
      `,
      { title: 'Nonexistent' },
    );

    expect(response.body.kind).toBe('single');
    if (response.body.kind === 'single') {
      expect(response.body.singleResult.errors).toBeUndefined();
      const result = response.body.singleResult.data?.searchOmdb as any;
      expect(result.totalResults).toBe(0);
      expect(result.items).toEqual([]);
      expect(result.error).toBe('Movie not found!');
    }
  });

  it('should support optional filters (year, type, page)', async () => {
    const response = await executeGraphQL(
      testSetup.server,
      testSetup.dataSources,
      `
        query SearchOmdb($title: String!, $year: Int, $type: OmdbType, $page: Int) {
          searchOmdb(title: $title, year: $year, type: $type, page: $page) {
            totalResults
            items {
              title
            }
          }
        }
      `,
      { title: 'Matrix', year: 1999, type: 'movie', page: 1 },
    );

    expect(response.body.kind).toBe('single');
    if (response.body.kind === 'single') {
      expect(response.body.singleResult.errors).toBeUndefined();
    }
  });

  it('should require title argument', async () => {
    const response = await executeGraphQL(
      testSetup.server,
      testSetup.dataSources,
      `
        query {
          searchOmdb {
            totalResults
          }
        }
      `,
    );

    expect(response.body.kind).toBe('single');
    if (response.body.kind === 'single') {
      expect(response.body.singleResult.errors).toBeDefined();
      expect(response.body.singleResult.errors?.[0].message).toContain('title');
    }
  });

  it('should validate argument types', async () => {
    const response = await executeGraphQL(
      testSetup.server,
      testSetup.dataSources,
      `
        query SearchOmdb($title: String!, $year: Int) {
          searchOmdb(title: $title, year: $year) {
            totalResults
          }
        }
      `,
      { title: 'Matrix', year: 'invalid' },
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
        query SearchOmdb($title: String!) {
          searchOmdb(title: $title) {
            totalResults
          }
        }
      `,
      { title: '' },
    );

    expect(response.body.kind).toBe('single');
    if (response.body.kind === 'single') {
      expect(response.body.singleResult.errors).toBeDefined();
      expect(response.body.singleResult.errors?.[0].message).toContain('Title is required');
    }
  });
});
