export const resolvers = {
    Query: {
        localMovies: async (_parent, _args, { dataSources }) => {
            return dataSources.movies.getAllMovies();
        },
        localMovie: async (_parent, { id }, { dataSources }) => {
            return dataSources.movies.getMovieById(Number(id));
        },
        searchOmdb: async (_parent, args, { dataSources }) => {
            const result = await dataSources.omdb.searchMovies(args);
            return {
                totalResults: result.totalResults,
                items: result.items,
                error: result.error,
            };
        },
    },
    Mutation: {
        addMovie: async (_parent, { input }, { dataSources }) => {
            return dataSources.movies.addMovie(input);
        },
        addMovieFromOmdb: async (_parent, { imdbId }, { dataSources }) => {
            const omdbMovie = await dataSources.omdb.getMovieById(imdbId);
            if (!omdbMovie) {
                throw new Error(`OMDb movie not found for id ${imdbId}`);
            }
            return dataSources.movies.addMovie({
                title: omdbMovie.title,
                releaseYear: omdbMovie.year,
                director: omdbMovie.director,
                imdbId: omdbMovie.imdbId,
                posterUrl: omdbMovie.poster,
                plot: omdbMovie.plot,
            });
        },
    },
    Movie: {
        omdb: async (movie, _args, { dataSources }) => {
            if (!movie.imdbId) {
                return null;
            }
            return dataSources.omdb.getMovieById(movie.imdbId);
        },
    },
    OmdbMovie: {
        ratings: (movie) => movie.ratings ?? [],
    },
    OmdbSearchResult: {
        totalResults: (result) => result.totalResults ?? 0,
        items: (result) => result.items ?? [],
    },
};
