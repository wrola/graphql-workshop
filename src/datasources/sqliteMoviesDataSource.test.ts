import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { open, type Database } from 'sqlite';
import sqlite3 from 'sqlite3';
import { SqliteMoviesDataSource } from './sqliteMoviesDataSource.js';

describe('SqliteMoviesDataSource', () => {
  let db: Database<sqlite3.Database, sqlite3.Statement>;
  let dataSource: SqliteMoviesDataSource;

  beforeEach(async () => {
    // Create in-memory database for each test
    db = await open({
      filename: ':memory:',
      driver: sqlite3.Database,
    });
    dataSource = await SqliteMoviesDataSource.create(db);
  });

  afterEach(async () => {
    await db.close();
  });

  describe('addMovie', () => {
    it('should add a new movie', async () => {
      const movie = await dataSource.addMovie({
        title: 'The Matrix',
        releaseYear: 1999,
        director: 'Wachowski Brothers',
        imdbId: 'tt0133093',
      });

      expect(movie).toMatchObject({
        title: 'The Matrix',
        releaseYear: 1999,
        director: 'Wachowski Brothers',
        imdbId: 'tt0133093',
      });
      expect(movie.id).toBeDefined();
      expect(movie.createdAt).toBeDefined();
    });

    it('should upsert movie on imdbId conflict', async () => {
      // Add first movie
      const movie1 = await dataSource.addMovie({
        title: 'The Matrix',
        releaseYear: 1999,
        imdbId: 'tt0133093',
      });

      // Add same imdbId with different data
      const movie2 = await dataSource.addMovie({
        title: 'The Matrix (Updated)',
        releaseYear: 1999,
        director: 'The Wachowskis',
        imdbId: 'tt0133093',
      });

      // Should have same ID but updated title
      expect(movie2.id).toBe(movie1.id);
      expect(movie2.title).toBe('The Matrix (Updated)');
      expect(movie2.director).toBe('The Wachowskis');

      // Verify only one record exists
      const allMovies = await dataSource.getAllMovies();
      expect(allMovies).toHaveLength(1);
    });

    it('should handle movies without optional fields', async () => {
      const movie = await dataSource.addMovie({
        title: 'Unknown Movie',
      });

      expect(movie.title).toBe('Unknown Movie');
      expect(movie.releaseYear).toBeNull();
      expect(movie.director).toBeNull();
      expect(movie.imdbId).toBeNull();
    });
  });

  describe('getAllMovies', () => {
    it('should return empty array when no movies exist', async () => {
      const movies = await dataSource.getAllMovies();
      expect(movies).toEqual([]);
    });

    it('should return all movies sorted by year desc, title asc', async () => {
      await dataSource.addMovie({ title: 'Zoolander', releaseYear: 2001 });
      await dataSource.addMovie({ title: 'Avatar', releaseYear: 2009 });
      await dataSource.addMovie({ title: 'Alien', releaseYear: 2009 });

      const movies = await dataSource.getAllMovies();

      expect(movies).toHaveLength(3);
      expect(movies[0].title).toBe('Alien');
      expect(movies[0].releaseYear).toBe(2009);
      expect(movies[1].title).toBe('Avatar');
      expect(movies[1].releaseYear).toBe(2009);
      expect(movies[2].title).toBe('Zoolander');
      expect(movies[2].releaseYear).toBe(2001);
    });
  });

  describe('getMovieById', () => {
    it('should return movie by id', async () => {
      const created = await dataSource.addMovie({
        title: 'Inception',
        releaseYear: 2010,
      });

      const found = await dataSource.getMovieById(created.id);

      expect(found).toMatchObject({
        id: created.id,
        title: 'Inception',
        releaseYear: 2010,
      });
    });

    it('should return null for non-existent id', async () => {
      const found = await dataSource.getMovieById(99999);
      expect(found).toBeNull();
    });
  });

  describe('getMovieByImdbId', () => {
    it('should return movie by imdbId', async () => {
      await dataSource.addMovie({
        title: 'The Dark Knight',
        releaseYear: 2008,
        imdbId: 'tt0468569',
      });

      const found = await dataSource.getMovieByImdbId('tt0468569');

      expect(found).toMatchObject({
        title: 'The Dark Knight',
        releaseYear: 2008,
        imdbId: 'tt0468569',
      });
    });

    it('should return null for non-existent imdbId', async () => {
      const found = await dataSource.getMovieByImdbId('tt9999999');
      expect(found).toBeNull();
    });
  });

  describe('searchByTitle', () => {
    beforeEach(async () => {
      await dataSource.addMovie({ title: 'The Matrix', releaseYear: 1999 });
      await dataSource.addMovie({ title: 'The Matrix Reloaded', releaseYear: 2003 });
      await dataSource.addMovie({ title: 'Matrix Revolutions', releaseYear: 2003 });
      await dataSource.addMovie({ title: 'Inception', releaseYear: 2010 });
    });

    it('should find movies by partial title match', async () => {
      const results = await dataSource.searchByTitle('Matrix');

      expect(results).toHaveLength(3);
      expect(results.every((m) => m.title.toLowerCase().includes('matrix'))).toBe(true);
    });

    it('should be case-insensitive', async () => {
      const results = await dataSource.searchByTitle('matrix');

      expect(results).toHaveLength(3);
    });

    it('should return empty array when no matches', async () => {
      const results = await dataSource.searchByTitle('Nonexistent');

      expect(results).toEqual([]);
    });

    it('should limit results to 20', async () => {
      // Add 25 movies
      for (let i = 1; i <= 25; i++) {
        await dataSource.addMovie({ title: `Test Movie ${i}`, releaseYear: 2020 });
      }

      const results = await dataSource.searchByTitle('Test');

      expect(results).toHaveLength(20);
    });
  });
});
