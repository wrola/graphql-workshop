# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Apollo Server demo combining local SQLite movie database with external OMDb API integration. Built with TypeScript using ESM modules. The server exposes a unified GraphQL API that allows querying local movies, searching OMDb, and enriching local data with external OMDb information.

## Environment Setup

**Required Node version**: 20.11.1 (use `nvm use 20.11.1`)

**Environment variables**: Copy `.env.example` to `.env` and add your OMDb API key (`OMDB_API_KEY`). Optional: set `DATABASE_PATH` to customize SQLite location and `PORT` for server port (defaults to 4000).

## Common Commands

```bash
# Install dependencies
npm install

# Database setup
npm run db:seed              # Seed SQLite database with initial data

# Development
npm run dev                  # Start dev server with tsx watch (auto-reload)
npm run build                # Compile TypeScript to dist/
npm start                    # Run compiled server from dist/

# Note: No test suite is currently configured
```

## Architecture

### Schema Modularity

GraphQL schema is split into type-specific modules in `src/schema/`:
- `queries/query.ts` - Query type definitions and resolvers
- `mutations/mutation.ts` - Mutation type definitions and resolvers
- `types/movie.ts` - Local Movie type with `omdb` field resolver
- `types/omdbMovie.ts` - OMDb movie type
- `types/omdbSearchResult.ts` - Search result wrapper type

Each module exports both typeDefs (DocumentNode) and resolvers. The `src/schema/index.ts` aggregates all modules using a custom `mergeResolverMaps` function to deep-merge resolver objects.

### Data Sources Pattern

Two data source classes in `src/datasources/`:
- `SqliteMoviesDataSource` - Manages local SQLite operations (CRUD, search by title, upsert on conflict)
- `OmdbDataSource` - Wraps OMDb API client (search, lookup by IMDb ID or title)

Both sources are instantiated once via `createDataSources()` which returns a cached `DataSources` object containing `{ movies, omdb }`. This object is injected into the Apollo context on every request.

### Field Resolver Pattern

The `Movie.omdb` field is a **lazy resolver** that enriches local movie data with live OMDb information. It only fetches from OMDb when explicitly queried. Implementation in `src/schema/types/movie.ts`:
- If local movie has `imdbId`, call `context.dataSources.omdb.getMovieById(imdbId)`
- Otherwise, attempt lookup by `title` and optional `releaseYear`
- Returns `null` if no match found

### HTTP Client Abstraction

Shared HTTP client in `src/clients/httpClient.ts` using `undici`. The OMDb client wrapper in `src/clients/index.ts` pre-configures base URL and API key from environment. All external requests go through this abstraction to maintain consistent error handling and authentication.

### Database Initialization

`SqliteMoviesDataSource.create()` is an async factory that auto-runs table creation and indexing SQL before returning the data source instance. This ensures schema exists before any queries execute. The database connection itself is managed by `src/utils/database.ts` using the `sqlite` package.

## Key GraphQL Operations

- `Query.localMovies` - List all local movies (sorted by year desc, title asc)
- `Query.searchOmdb(title, year?, type?, page?)` - Search OMDb API
- `Mutation.addMovie(input)` - Insert/update local movie (upserts on `imdb_id` conflict)
- `Mutation.addMovieFromOmdb(title, year?)` - Fetch from OMDb and persist locally
- `Movie.omdb` - Field resolver that enriches local movie with OMDb data

## TypeScript Configuration

- **Module system**: ES2021 target with NodeNext module resolution
- **Strict mode**: enabled
- **Output**: `src/` compiles to `dist/` maintaining directory structure
- All imports use `.js` extensions (required for ESM even when importing `.ts` files)

## Known Limitations

- No automated test suite (recommended: add vitest or jest with Apollo testing utilities)
- OMDb API key required for external search/enrichment features
- GraphQL Playground is enabled in production (change plugin if deploying publicly)
