import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { createTestServer, executeGraphQL, type TestServerSetup } from '../../utils/testServer.js';

describe('localMovie query (integration)', () => {
  let testSetup: TestServerSetup;

  beforeEach(async () => {
    testSetup = await createTestServer({
      seedData: [
        { title: 'The Matrix', releaseYear: 1999, imdbId: 'tt0133093' },
        { title: 'Inception', releaseYear: 2010, imdbId: 'tt1375666' },
      ],
    });
  });

  afterEach(async () => {
    await testSetup.cleanup();
  });

  it('should return movie by ID through GraphQL', async () => {
    const response = await executeGraphQL(
      testSetup.server,
      testSetup.dataSources,
      `
        query GetMovie($id: ID!) {
          localMovie(id: $id) {
            id
            title
            releaseYear
            imdbId
          }
        }
      `,
      { id: '1' },
    );

    expect(response.body.kind).toBe('single');
    if (response.body.kind === 'single') {
      expect(response.body.singleResult.errors).toBeUndefined();
      expect(response.body.singleResult.data?.localMovie).toMatchObject({
        id: '1',
        title: 'The Matrix',
        releaseYear: 1999,
        imdbId: 'tt0133093',
      });
    }
  });

  it('should return null when movie not found', async () => {
    const response = await executeGraphQL(
      testSetup.server,
      testSetup.dataSources,
      `
        query GetMovie($id: ID!) {
          localMovie(id: $id) {
            id
            title
          }
        }
      `,
      { id: '999' },
    );

    expect(response.body.kind).toBe('single');
    if (response.body.kind === 'single') {
      expect(response.body.singleResult.errors).toBeUndefined();
      expect(response.body.singleResult.data?.localMovie).toBeNull();
    }
  });

  it('should support field selection', async () => {
    const response = await executeGraphQL(
      testSetup.server,
      testSetup.dataSources,
      `
        query GetMovie($id: ID!) {
          localMovie(id: $id) {
            title
          }
        }
      `,
      { id: '2' },
    );

    expect(response.body.kind).toBe('single');
    if (response.body.kind === 'single') {
      expect(response.body.singleResult.errors).toBeUndefined();
      const movie = response.body.singleResult.data?.localMovie;
      expect(movie).toHaveProperty('title', 'Inception');
      expect(movie).not.toHaveProperty('id');
      expect(movie).not.toHaveProperty('releaseYear');
    }
  });

  it('should require ID argument', async () => {
    const response = await executeGraphQL(
      testSetup.server,
      testSetup.dataSources,
      `
        query {
          localMovie {
            id
            title
          }
        }
      `,
    );

    expect(response.body.kind).toBe('single');
    if (response.body.kind === 'single') {
      expect(response.body.singleResult.errors).toBeDefined();
      expect(response.body.singleResult.errors?.[0].message).toContain('id');
    }
  });

  it('should validate ID type', async () => {
    const response = await executeGraphQL(
      testSetup.server,
      testSetup.dataSources,
      `
        query GetMovie($id: ID!) {
          localMovie(id: $id) {
            title
          }
        }
      `,
      { id: null },
    );

    expect(response.body.kind).toBe('single');
    if (response.body.kind === 'single') {
      expect(response.body.singleResult.errors).toBeDefined();
    }
  });
});
