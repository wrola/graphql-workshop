import graphqlTag from 'graphql-tag';
const gql = graphqlTag.default || graphqlTag;
import type { ApolloContext } from '../../types/context.js';
import type { OmdbSearchParams, OmdbSearchResult } from '../../types/movies.js';
import { ExternalServiceError } from '../../utils/errors.js';
import { validatePage, validateTitle, validateYear } from '../../utils/validation.js';

export const searchOmdbTypeDef = gql`
  extend type Query {
    searchOmdb(title: String!, year: Int, type: OmdbType, page: Int): OmdbSearchResult!
  }
`;

export const searchOmdbResolver = {
  Query: {
    searchOmdb: async (
      _parent: unknown,
      args: OmdbSearchParams,
      { dataSources }: ApolloContext,
    ): Promise<OmdbSearchResult> => {
      validateTitle(args.title);
      validateYear(args.year);
      validatePage(args.page);

      try {
        const result = await dataSources.omdb.searchMovies(args);
        return {
          totalResults: result.totalResults,
          items: result.items,
          error: result.error,
        };
      } catch (error) {
        throw new ExternalServiceError(`Failed to search OMDb: ${error instanceof Error ? error.message : 'Unknown error'}`, 'OMDb');
      }
    },
  },
};
