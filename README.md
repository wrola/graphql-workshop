# Apollo SQLite + OMDb (TypeScript)

Apollo Server demo that exposes local movies stored in SQLite alongside results from the public [OMDb API](http://www.omdbapi.com/). The project uses TypeScript, a shared HTTP client, and typed data sources to keep both local and remote access consistent.

## Prerequisites

- [nvm](https://github.com/nvm-sh/nvm) (recommended)
- Node.js 20.11.1 (`nvm use 20.11.1`)
- npm (bundled with Node)

## Getting Started

```bash
nvm use 20.11.1
npm install
cp .env.example .env # add your OMDb API key
npm run db:seed
npm run build
npm start
```

The server starts on `http://localhost:4000` with GraphQL Playground enabled.

### Development mode

```bash
npm run dev
```

Runs the server with `tsx --watch`, recompiling on change.

## GraphQL Schema Highlights

- `Query.localMovies` – list of locally stored movies
- `Query.searchOmdb` – search OMDb by title/year/type
- `Mutation.addMovie` – insert or update a local record
- `Mutation.addMovieFromOmdb` – fetch from OMDb and persist locally
- `Movie.omdb` – resolver that lazily enriches a local movie with live OMDb data

## Project Structure

```
src/
  clients/      // Shared HTTP client and OMDb wrapper
  datasources/  // SQLite + OMDb data source classes
  schema/       // GraphQL typedefs and resolvers
  scripts/      // Utility scripts (database seeding)
  types/        // Shared TypeScript interfaces
  utils/        // SQLite connection helpers
```

The compiled output is emitted to `dist/` via `npm run build`.

## Testing

No automated tests are bundled. Recommended next steps:

1. Add integration tests that exercise GraphQL operations. Tools like `vitest` or `jest` with `@apollo/server/testing` work well.
2. Mock the OMDb client to avoid external calls during tests.

## Troubleshooting

- **`npx`/`npm` errors referencing `node:path`** – ensure the active Node runtime is ≥ 18 (e.g., `nvm use 20.11.1`).
- **OMDb errors** – the API key is required; double-check `.env` or the environment.
- **SQLite file location** – set `DATABASE_PATH` in `.env` to change the DB location.
