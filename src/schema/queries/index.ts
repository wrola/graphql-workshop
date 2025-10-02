import graphqlTag from 'graphql-tag';
const gql = graphqlTag.default || graphqlTag;
import { mergeResolvers, mergeTypeDefs } from '@graphql-tools/merge';
import { localMoviesTypeDef, localMoviesResolver } from './localMovies.js';
import { localMovieTypeDef, localMovieResolver } from './localMovie.js';
import { searchOmdbTypeDef, searchOmdbResolver } from './searchOmdb.js';

// Base Query type definition
const baseQueryTypeDef = gql`
  type Query
`;

export const queryTypeDefs = mergeTypeDefs([
  baseQueryTypeDef,
  localMoviesTypeDef,
  localMovieTypeDef,
  searchOmdbTypeDef,
]);

export const queryResolvers = mergeResolvers([
  localMoviesResolver,
  localMovieResolver,
  searchOmdbResolver,
]);
