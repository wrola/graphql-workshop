import graphqlTag from 'graphql-tag';
const gql = graphqlTag.default || graphqlTag;
import type { OmdbMovie, OmdbSearchResult } from '../../types/movies.js';

export const omdbSearchResultTypeDefs = gql`
  type OmdbSearchResult {
    totalResults: Int!
    items: [OmdbMovie!]!
    error: String
  }
`;

export const omdbSearchResultResolvers = {
  OmdbSearchResult: {
    totalResults: (result: OmdbSearchResult): number => result.totalResults ?? 0,
    items: (result: OmdbSearchResult): OmdbMovie[] => result.items ?? [],
  },
};
