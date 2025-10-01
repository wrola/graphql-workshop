export interface LocalMovie {
  id: number;
  title: string;
  releaseYear: number | null;
  director: string | null;
  imdbId: string | null;
  posterUrl: string | null;
  plot: string | null;
  createdAt: string;
}

export interface LocalMovieInput {
  title: string;
  releaseYear?: number | null;
  director?: string | null;
  imdbId?: string | null;
  posterUrl?: string | null;
  plot?: string | null;
}

export interface OmdbRating {
  source: string;
  value: string;
}

export type OmdbType = 'movie' | 'series' | 'episode';

export interface OmdbMovie {
  imdbId: string;
  title: string;
  year: number | null;
  rated: string | null;
  released: string | null;
  runtime: string | null;
  genre: string | null;
  director: string | null;
  writer: string | null;
  actors: string | null;
  plot: string | null;
  language: string | null;
  country: string | null;
  awards: string | null;
  poster: string | null;
  ratings: OmdbRating[];
  metascore: string | null;
  imdbRating: string | null;
  imdbVotes: string | null;
  type: OmdbType | null;
  dvd: string | null;
  boxOffice: string | null;
  production: string | null;
  website: string | null;
}

export interface OmdbSearchResult {
  totalResults: number;
  items: OmdbMovie[];
  error: string | null;
}

export interface OmdbSearchParams {
  title: string;
  year?: number;
  type?: OmdbType;
  page?: number;
}
