import graphqlTag from 'graphql-tag';
const gql = graphqlTag.default || graphqlTag;
import { mergeResolvers, mergeTypeDefs } from '@graphql-tools/merge';
import { addMovieTypeDef, addMovieResolver } from './addMovie.js';
import { addMovieFromOmdbTypeDef, addMovieFromOmdbResolver } from './addMovieFromOmdb.js';

// Base Mutation type definition
const baseMutationTypeDef = gql`
  type Mutation
`;

export const mutationTypeDefs = mergeTypeDefs([
  baseMutationTypeDef,
  addMovieTypeDef,
  addMovieFromOmdbTypeDef,
]);

export const mutationResolvers = mergeResolvers([
  addMovieResolver,
  addMovieFromOmdbResolver,
]);
