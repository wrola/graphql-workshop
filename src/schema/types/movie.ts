import graphqlTag from 'graphql-tag';
const gql = graphqlTag.default || graphqlTag;
import type { ApolloContext } from '../../types/context.js';
import type { LocalMovie, OmdbMovie as OmdbMovieType } from '../../types/movies.js';
import { requireRole } from '../../utils/auth.js';

export const movieTypeDefs = gql`
  type Movie {
    id: ID!
    title: String!
    releaseYear: Int
    director: String
    imdbId: String
    posterUrl: String
    plot: String
    createdAt: String
    omdb: OmdbMovie
    owner: String
  }
`;

export const movieResolvers = {
  Movie: {
    omdb: async (
      movie: LocalMovie,
      _args: Record<string, unknown>,
      { dataSources }: ApolloContext,
    ): Promise<OmdbMovieType | null> => {
      if (!movie.imdbId) {
        return null;
      }

      return dataSources.omdb.getMovieById(movie.imdbId);
    },

    owner: (
      _movie: LocalMovie,
      _args: Record<string, unknown>,
      { user }: ApolloContext,
    ): string => {
      requireRole(user, 'admin');
      return 'admin@example.com';
    },
  },
};
