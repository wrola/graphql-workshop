import graphqlTag from 'graphql-tag';
const gql = graphqlTag.default || graphqlTag;
import type { ApolloContext } from '../../types/context.js';
import type { LocalMovie, LocalMovieInput } from '../../types/movies.js';
import { DatabaseError } from '../../utils/errors.js';
import { validateImdbId, validateTitle, validateYear } from '../../utils/validation.js';

interface AddMovieArgs {
  input: LocalMovieInput;
}

export const addMovieTypeDef = gql`
  input AddMovieInput {
    title: String!
    releaseYear: Int
    director: String
    imdbId: String
    posterUrl: String
    plot: String
  }

  extend type Mutation {
    addMovie(input: AddMovieInput!): Movie!
  }
`;

export const addMovieResolver = {
  Mutation: {
    addMovie: async (
      _parent: unknown,
      { input }: AddMovieArgs,
      { dataSources }: ApolloContext,
    ): Promise<LocalMovie> => {
      validateTitle(input.title);
      validateYear(input.releaseYear);
      validateImdbId(input.imdbId);

      try {
        return await dataSources.movies.addMovie(input);
      } catch (error) {
        throw new DatabaseError(`Failed to add movie: ${error instanceof Error ? error.message : 'Unknown error'}`);
      }
    },
  },
};
