import type { DocumentNode } from 'graphql';
import { mergeResolvers } from '@graphql-tools/merge';
import { queryTypeDefs, queryResolvers } from './queries/index.js';
import { mutationTypeDefs, mutationResolvers } from './mutations/index.js';
import { movieTypeDefs, movieResolvers } from './types/movie.js';
import { omdbMovieTypeDefs, omdbMovieResolvers } from './types/omdbMovie.js';
import {
  omdbSearchResultTypeDefs,
  omdbSearchResultResolvers,
} from './types/omdbSearchResult.js';

export const typeDefs: DocumentNode[] = [
  queryTypeDefs,
  mutationTypeDefs,
  movieTypeDefs,
  omdbMovieTypeDefs,
  omdbSearchResultTypeDefs,
];

export const resolvers = mergeResolvers([
  queryResolvers,
  mutationResolvers,
  movieResolvers,
  omdbMovieResolvers,
  omdbSearchResultResolvers,
]);
