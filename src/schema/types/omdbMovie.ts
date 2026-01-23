import graphqlTag from 'graphql-tag';
const gql = graphqlTag.default || graphqlTag;
import type { ApolloContext } from '../../types/context.js';
import type { LocalMovie, OmdbMovie } from '../../types/movies.js';

export const omdbMovieTypeDefs = gql`
  type OmdbMovie {
    imdbId: ID!
    title: String!
    """
    Resolve back to local Movie - creates recursive relationship with Movie.omdb
    """
    localMovie: Movie
    year: Int
    rated: String
    released: String
    runtime: String
    genre: String
    director: String
    writer: String
    actors: String
    plot: String
    language: String
    country: String
    awards: String
    poster: String
    ratings: [OmdbRating!]!
    metascore: String
    imdbRating: String
    imdbVotes: String
    type: OmdbType
    dvd: String
    boxOffice: String
    production: String
    website: String
  }

  type OmdbRating {
    source: String!
    value: String!
  }

  enum OmdbType {
    movie
    series
    episode
  }
`;

export const omdbMovieResolvers = {
  OmdbMovie: {
    ratings: (movie: OmdbMovie): OmdbMovie['ratings'] => movie.ratings ?? [],

    localMovie: async (
      omdbMovie: OmdbMovie,
      _args: Record<string, unknown>,
      { dataSources }: ApolloContext,
    ): Promise<LocalMovie | null> => {
      return dataSources.movies.getMovieByImdbId(omdbMovie.imdbId);
    },
  },
};
