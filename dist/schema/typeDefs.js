import { gql } from 'graphql-tag';
export const typeDefs = gql `
  type Movie {
    id: ID!
    title: String!
    releaseYear: Int
    director: String
    imdbId: String
    posterUrl: String
    plot: String
    createdAt: String
    omdb: OmdbMovie
  }

  type OmdbMovie {
    imdbId: ID!
    title: String!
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

  type OmdbSearchResult {
    totalResults: Int!
    items: [OmdbMovie!]!
    error: String
  }

  enum OmdbType {
    movie
    series
    episode
  }

  input AddMovieInput {
    title: String!
    releaseYear: Int
    director: String
    imdbId: String
    posterUrl: String
    plot: String
  }

  type Query {
    localMovies: [Movie!]!
    localMovie(id: ID!): Movie
    searchOmdb(title: String!, year: Int, type: OmdbType, page: Int): OmdbSearchResult!
  }

  type Mutation {
    addMovie(input: AddMovieInput!): Movie!
    addMovieFromOmdb(imdbId: ID!): Movie!
  }
`;
