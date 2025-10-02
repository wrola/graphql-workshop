import graphqlTag from 'graphql-tag';
const gql = graphqlTag.default || graphqlTag;
import type { ApolloContext } from '../../types/context.js';
import type { LocalMovie } from '../../types/movies.js';
import { DatabaseError } from '../../utils/errors.js';

export const localMovieTypeDef = gql`
  extend type Query {
    localMovie(id: ID!): Movie
  }
`;

export const localMovieResolver = {
  Query: {
    localMovie: async (
      _parent: unknown,
      { id }: { id: string },
      { dataSources }: ApolloContext,
    ): Promise<LocalMovie | null> => {
      try {
        return await dataSources.movies.getMovieById(Number(id));
      } catch (error) {
        throw new DatabaseError(`Failed to fetch movie by ID: ${error instanceof Error ? error.message : 'Unknown error'}`);
      }
    },
  },
};
