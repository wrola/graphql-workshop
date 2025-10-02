import 'dotenv/config';
import { SqliteMoviesDataSource } from '../datasources/sqliteMoviesDataSource.js';
import { closeDatabase, createDatabase } from '../utils/database.js';
import { logger } from '../utils/logger.js';
import type { LocalMovieInput } from '../types/movies.js';

const sampleMovies: LocalMovieInput[] = [
  {
    title: 'Inception',
    releaseYear: 2010,
    director: 'Christopher Nolan',
    imdbId: 'tt1375666',
    posterUrl:
      'https://m.media-amazon.com/images/M/MV5BNjViNWY0YzUtNjYwOS00ODhhLTgwZjMtNzE4MmUxOGRiMTQ0XkEyXkFqcGc@._V1_SX300.jpg',
    plot: 'A thief who steals corporate secrets through dream-sharing tech gets the inverse task of planting an idea into the mind of a CEO.',
  },
  {
    title: 'The Matrix',
    releaseYear: 1999,
    director: 'Lana Wachowski, Lilly Wachowski',
    imdbId: 'tt0133093',
    posterUrl:
      'https://m.media-amazon.com/images/M/MV5BNzQzOTk3OTAtNDQ0Zi00ZTk0LThhYTQtYjU1MjdhN2QzOTFiXkEyXkFqcGc@._V1_SX300.jpg',
    plot: 'A hacker discovers the reality he knows is a simulation and joins a rebellion against the machines controlling it.',
  },
  {
    title: 'Interstellar',
    releaseYear: 2014,
    director: 'Christopher Nolan',
    imdbId: 'tt0816692',
    posterUrl:
      'https://m.media-amazon.com/images/M/MV5BMjIxNTU4MzY4MF5BMl5BanBnXkFtZTgwNjUxNzE3MjE@._V1_SX300.jpg',
    plot: 'A group of explorers travel through a wormhole in space in an attempt to ensure humanity\'s survival.',
  },
];

async function seedDatabase(): Promise<void> {
  const db = await createDatabase();
  const moviesDataSource = await SqliteMoviesDataSource.create(db);

  await db.exec('DELETE FROM movies');

  for (const movie of sampleMovies) {
    await moviesDataSource.addMovie(movie);
  }

  logger.info({ count: sampleMovies.length }, 'Database seeded successfully');

  await closeDatabase(db);
}

seedDatabase()
  .catch((error) => {
    logger.error({ error }, 'Failed to seed database');
    process.exitCode = 1;
  });
