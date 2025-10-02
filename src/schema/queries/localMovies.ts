import graphqlTag from 'graphql-tag';
const gql = graphqlTag.default || graphqlTag;
import type { ApolloContext } from '../../types/context.js';
import type { LocalMovie } from '../../types/movies.js';
import { DatabaseError } from '../../utils/errors.js';

export const localMoviesTypeDef = gql`
  extend type Query {
    localMovies: [Movie!]!
  }
`;

export const localMoviesResolver = {
  Query: {
    localMovies: async (
      _parent: unknown,
      _args: Record<string, unknown>,
      { dataSources }: ApolloContext,
    ): Promise<LocalMovie[]> => {
      try {
        return await dataSources.movies.getAllMovies();
      } catch (error) {
        throw new DatabaseError(`Failed to fetch local movies: ${error instanceof Error ? error.message : 'Unknown error'}`);
      }
    },
  },
};
