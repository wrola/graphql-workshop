import gql from 'graphql-tag';
import type { ApolloContext } from '../../types/context.js';
import type { LocalMovie, LocalMovieInput } from '../../types/movies.js';

interface AddMovieArgs {
  input: LocalMovieInput;
}

interface AddMovieFromOmdbArgs {
  imdbId: string;
}

export const mutationTypeDefs = gql`
  input AddMovieInput {
    title: String!
    releaseYear: Int
    director: String
    imdbId: String
    posterUrl: String
    plot: String
  }

  type Mutation {
    addMovie(input: AddMovieInput!): Movie!
    addMovieFromOmdb(imdbId: ID!): Movie!
  }
`;

export const mutationResolvers = {
  Mutation: {
    addMovie: async (
      _parent: unknown,
      { input }: AddMovieArgs,
      { dataSources }: ApolloContext,
    ): Promise<LocalMovie> => {
      return dataSources.movies.addMovie(input);
    },
    addMovieFromOmdb: async (
      _parent: unknown,
      { imdbId }: AddMovieFromOmdbArgs,
      { dataSources }: ApolloContext,
    ): Promise<LocalMovie> => {
      const omdbMovie = await dataSources.omdb.getMovieById(imdbId);
      if (!omdbMovie) {
        throw new Error(`OMDb movie not found for id ${imdbId}`);
      }

      return dataSources.movies.addMovie({
        title: omdbMovie.title,
        releaseYear: omdbMovie.year,
        director: omdbMovie.director,
        imdbId: omdbMovie.imdbId,
        posterUrl: omdbMovie.poster,
        plot: omdbMovie.plot,
      });
    },
  },
};
