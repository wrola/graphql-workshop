import gql from 'graphql-tag';
import type { ApolloContext } from '../../types/context.js';
import type { LocalMovie, OmdbSearchParams, OmdbSearchResult } from '../../types/movies.js';

export const queryTypeDefs = gql`
  type Query {
    localMovies: [Movie!]!
    localMovie(id: ID!): Movie
    searchOmdb(title: String!, year: Int, type: OmdbType, page: Int): OmdbSearchResult!
  }
`;

export const queryResolvers = {
  Query: {
    localMovies: async (
      _parent: unknown,
      _args: Record<string, unknown>,
      { dataSources }: ApolloContext,
    ): Promise<LocalMovie[]> => {
      return dataSources.movies.getAllMovies();
    },
    localMovie: async (
      _parent: unknown,
      { id }: { id: string },
      { dataSources }: ApolloContext,
    ): Promise<LocalMovie | null> => {
      return dataSources.movies.getMovieById(Number(id));
    },
    searchOmdb: async (
      _parent: unknown,
      args: OmdbSearchParams,
      { dataSources }: ApolloContext,
    ): Promise<OmdbSearchResult> => {
      const result = await dataSources.omdb.searchMovies(args);
      return {
        totalResults: result.totalResults,
        items: result.items,
        error: result.error,
      };
    },
  },
};
