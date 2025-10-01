const TABLE_SQL = `
  CREATE TABLE IF NOT EXISTS movies (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    release_year INTEGER,
    director TEXT,
    imdb_id TEXT UNIQUE,
    poster_url TEXT,
    plot TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );
`;
const INDEX_SQL = `CREATE INDEX IF NOT EXISTS idx_movies_imdb_id ON movies(imdb_id);`;
function mapMovieRow(row) {
    if (!row) {
        return null;
    }
    return {
        id: row.id,
        title: row.title,
        releaseYear: row.release_year,
        director: row.director,
        imdbId: row.imdb_id,
        posterUrl: row.poster_url,
        plot: row.plot,
        createdAt: row.created_at,
    };
}
function isLocalMovie(movie) {
    return movie !== null;
}
export class SqliteMoviesDataSource {
    constructor(db) {
        this.db = db;
    }
    static async create(db) {
        await db.exec(TABLE_SQL);
        await db.exec(INDEX_SQL);
        return new SqliteMoviesDataSource(db);
    }
    async getAllMovies() {
        const rows = (await this.db.all('SELECT * FROM movies ORDER BY release_year DESC, title ASC'));
        return rows.map(mapMovieRow).filter(isLocalMovie);
    }
    async getMovieById(id) {
        const row = await this.db.get('SELECT * FROM movies WHERE id = ?', id);
        return mapMovieRow(row);
    }
    async getMovieByImdbId(imdbId) {
        const row = await this.db.get('SELECT * FROM movies WHERE imdb_id = ?', imdbId);
        return mapMovieRow(row);
    }
    async searchByTitle(term) {
        const rows = (await this.db.all('SELECT * FROM movies WHERE title LIKE ? ORDER BY release_year DESC LIMIT 20', `%${term}%`));
        return rows.map(mapMovieRow).filter(isLocalMovie);
    }
    async addMovie({ title, releaseYear, director, imdbId, posterUrl, plot }) {
        const result = await this.db.run(`INSERT INTO movies (title, release_year, director, imdb_id, poster_url, plot)
       VALUES (?, ?, ?, ?, ?, ?)
       ON CONFLICT(imdb_id) DO UPDATE SET
         title = excluded.title,
         release_year = excluded.release_year,
         director = excluded.director,
         poster_url = excluded.poster_url,
         plot = excluded.plot`, title, releaseYear ?? null, director ?? null, imdbId ?? null, posterUrl ?? null, plot ?? null);
        if (result.lastID) {
            const movie = await this.getMovieById(result.lastID);
            if (movie) {
                return movie;
            }
        }
        if (imdbId) {
            const movie = await this.getMovieByImdbId(imdbId);
            if (movie) {
                return movie;
            }
        }
        const movie = await this.db.get('SELECT * FROM movies WHERE title = ? ORDER BY id DESC LIMIT 1', title);
        const mapped = mapMovieRow(movie);
        if (!mapped) {
            throw new Error('Failed to persist movie record.');
        }
        return mapped;
    }
}
