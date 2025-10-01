function parseYear(value) {
    if (!value) {
        return null;
    }
    const parsed = Number.parseInt(value, 10);
    return Number.isNaN(parsed) ? null : parsed;
}
function normalizeOmdbType(value) {
    if (!value) {
        return null;
    }
    if (value === 'movie' || value === 'series' || value === 'episode') {
        return value;
    }
    return null;
}
function normalizeRatings(ratings) {
    return (ratings ?? []).map((rating) => ({
        source: rating.Source,
        value: rating.Value,
    }));
}
export function normalizeOmdbMovie(payload) {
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
    constructor(httpClient) {
        this.httpClient = httpClient;
    }
    async searchMovies({ title, year, type, page = 1 }) {
        if (!title) {
            throw new Error('title is required for OMDb search');
        }
        const response = await this.httpClient.get('', {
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
            .filter((movie) => movie !== null);
        const totalResults = response.totalResults
            ? Number.parseInt(response.totalResults, 10)
            : items.length;
        return {
            totalResults: Number.isNaN(totalResults) ? items.length : totalResults,
            items,
            error: null,
        };
    }
    async getMovieById(imdbId) {
        if (!imdbId) {
            throw new Error('imdbId is required for OMDb lookup');
        }
        const response = await this.httpClient.get('', {
            query: { i: imdbId, plot: 'full' },
        });
        if (!response || response.Response === 'False') {
            return null;
        }
        return normalizeOmdbMovie(response);
    }
    async getMovieByTitle(title, { year } = {}) {
        if (!title) {
            throw new Error('title is required for OMDb lookup');
        }
        const response = await this.httpClient.get('', {
            query: { t: title, y: year, plot: 'full' },
        });
        if (!response || response.Response === 'False') {
            return null;
        }
        return normalizeOmdbMovie(response);
    }
}
