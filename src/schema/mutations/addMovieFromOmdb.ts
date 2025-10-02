import graphqlTag from 'graphql-tag';
const gql = graphqlTag.default || graphqlTag;
import type { ApolloContext } from '../../types/context.js';
import type { LocalMovie } from '../../types/movies.js';
import { DatabaseError, NotFoundError } from '../../utils/errors.js';
import { validateImdbId } from '../../utils/validation.js';

interface AddMovieFromOmdbArgs {
  imdbId: string;
}

export const addMovieFromOmdbTypeDef = gql`
  extend type Mutation {
    addMovieFromOmdb(imdbId: ID!): Movie!
  }
`;

export const addMovieFromOmdbResolver = {
  Mutation: {
    addMovieFromOmdb: async (
      _parent: unknown,
      { imdbId }: AddMovieFromOmdbArgs,
      { dataSources }: ApolloContext,
    ): Promise<LocalMovie> => {
      validateImdbId(imdbId);

      const omdbMovie = await dataSources.omdb.getMovieById(imdbId);
      if (!omdbMovie) {
        throw new NotFoundError(`OMDb movie not found for id ${imdbId}`);
      }

      try {
        return await dataSources.movies.addMovie({
          title: omdbMovie.title,
          releaseYear: omdbMovie.year,
          director: omdbMovie.director,
          imdbId: omdbMovie.imdbId,
          posterUrl: omdbMovie.poster,
          plot: omdbMovie.plot,
        });
      } catch (error) {
        throw new DatabaseError(`Failed to save movie from OMDb: ${error instanceof Error ? error.message : 'Unknown error'}`);
      }
    },
  },
};
