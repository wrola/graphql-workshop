import type { DocumentNode } from 'graphql';
import { queryTypeDefs, queryResolvers } from './queries/query.js';
import { mutationTypeDefs, mutationResolvers } from './mutations/mutation.js';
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

const resolverModules = [
  queryResolvers,
  mutationResolvers,
  movieResolvers,
  omdbMovieResolvers,
  omdbSearchResultResolvers,
];

type ResolverMap = Record<string, unknown>;

function mergeResolverMaps(target: ResolverMap, source: ResolverMap): ResolverMap {
  for (const [key, value] of Object.entries(source)) {
    if (
      value &&
      typeof value === 'object' &&
      !Array.isArray(value) &&
      typeof target[key] === 'object' &&
      target[key] !== null
    ) {
      target[key] = mergeResolverMaps(target[key] as ResolverMap, value as ResolverMap);
    } else if (
      value &&
      typeof value === 'object' &&
      !Array.isArray(value)
    ) {
      target[key] = mergeResolverMaps({}, value as ResolverMap);
    } else {
      target[key] = value;
    }
  }

  return target;
}

export const resolvers = resolverModules.reduce<ResolverMap>(
  (acc, current) => mergeResolverMaps(acc, current as ResolverMap),
  {},
);
