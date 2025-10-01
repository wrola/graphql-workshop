import type { HttpClient } from '../clients/httpClient.js';
import type {
  OmdbMovie,
  OmdbRating,
  OmdbSearchParams,
  OmdbSearchResult,
  OmdbType,
} from '../types/movies.js';

interface OmdbSearchApiResponse {
  Search?: OmdbApiMovie[];
  totalResults?: string;
  Response: 'True' | 'False';
  Error?: string;
}

interface OmdbApiMovie {
  imdbID: string;
  Title: string;
  Year?: string;
  Rated?: string;
  Released?: string;
  Runtime?: string;
  Genre?: string;
  Director?: string;
  Writer?: string;
  Actors?: string;
  Plot?: string;
  Language?: string;
  Country?: string;
  Awards?: string;
  Poster?: string;
  Ratings?: OmdbApiRating[];
  Metascore?: string;
  imdbRating?: string;
  imdbVotes?: string;
  Type?: string;
  DVD?: string;
  BoxOffice?: string;
  Production?: string;
  Website?: string;
}

interface OmdbApiRating {
  Source: string;
  Value: string;
}

interface OmdbLookupApiResponse extends OmdbApiMovie {
  Response: 'True' | 'False';
  Error?: string;
}

function parseYear(value?: string): number | null {
  if (!value) {
    return null;
  }

  const parsed = Number.parseInt(value, 10);
  return Number.isNaN(parsed) ? null : parsed;
}

function normalizeOmdbType(value?: string): OmdbType | null {
  if (!value) {
    return null;
  }

  if (value === 'movie' || value === 'series' || value === 'episode') {
    return value;
  }

  return null;
}

function normalizeRatings(ratings: OmdbApiRating[] | undefined): OmdbRating[] {
  return (ratings ?? []).map((rating) => ({
    source: rating.Source,
    value: rating.Value,
  }));
}

export function normalizeOmdbMovie(payload: OmdbApiMovie | null | undefined): OmdbMovie | null {
  if (!payload?.imdbID || !payload.Title) {
    return null;
  }

  return {
    imdbId: payload.imdbID,
    title: payload.Title,
    year: parseYear(payload.Year),
    rated: payload.Rated ?? null,
    released: payload.Released ?? null,
    runtime: payload.Runtime ?? null,
    genre: payload.Genre ?? null,
    director: payload.Director ?? null,
    writer: payload.Writer ?? null,
    actors: payload.Actors ?? null,
    plot: payload.Plot ?? null,
    language: payload.Language ?? null,
    country: payload.Country ?? null,
    awards: payload.Awards ?? null,
    poster: payload.Poster ?? null,
    ratings: normalizeRatings(payload.Ratings),
    metascore: payload.Metascore ?? null,
    imdbRating: payload.imdbRating ?? null,
    imdbVotes: payload.imdbVotes ?? null,
    type: normalizeOmdbType(payload.Type),
    dvd: payload.DVD ?? null,
    boxOffice: payload.BoxOffice ?? null,
    production: payload.Production ?? null,
    website: payload.Website ?? null,
  };
}

export class OmdbDataSource {
  constructor(private readonly httpClient: HttpClient) {}

  async searchMovies({ title, year, type, page = 1 }: OmdbSearchParams): Promise<OmdbSearchResult> {
    if (!title) {
      throw new Error('title is required for OMDb search');
    }

    const response = await this.httpClient.get<OmdbSearchApiResponse>('', {
      query: {
        s: title,
        y: year,
        type,
        page,
      },
    });

    if (!response || response.Response === 'False') {
      return {
        totalResults: 0,
        items: [],
        error: response?.Error ?? 'Unknown error from OMDb',
      };
    }

    const items = (response.Search ?? [])
      .map((item) => normalizeOmdbMovie(item))
      .filter((movie): movie is OmdbMovie => movie !== null);

    const totalResults = response.totalResults
      ? Number.parseInt(response.totalResults, 10)
      : items.length;

    return {
      totalResults: Number.isNaN(totalResults) ? items.length : totalResults,
      items,
      error: null,
    };
  }

  async getMovieById(imdbId: string): Promise<OmdbMovie | null> {
    if (!imdbId) {
      throw new Error('imdbId is required for OMDb lookup');
    }

    const response = await this.httpClient.get<OmdbLookupApiResponse>('', {
      query: { i: imdbId, plot: 'full' },
    });

    if (!response || response.Response === 'False') {
      return null;
    }

    return normalizeOmdbMovie(response);
  }

  async getMovieByTitle(title: string, { year }: { year?: number } = {}): Promise<OmdbMovie | null> {
    if (!title) {
      throw new Error('title is required for OMDb lookup');
    }

    const response = await this.httpClient.get<OmdbLookupApiResponse>('', {
      query: { t: title, y: year, plot: 'full' },
    });

    if (!response || response.Response === 'False') {
      return null;
    }

    return normalizeOmdbMovie(response);
  }
}
