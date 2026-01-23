# Apollo SQLite + OMDb (TypeScript)

Apollo Server demo that exposes local movies stored in SQLite alongside results from the public [OMDb API](https://www.omdbapi.com/). The project uses TypeScript, a shared HTTP client, and typed data sources to keep both local and remote access consistent.

## Prerequisites

- [nvm](https://github.com/nvm-sh/nvm) (recommended)
- Node.js 20.11.1 (`nvm use 20.11.1`)
- npm (bundled with Node)

## Getting Started

1. **Get your OMDb API Key**
   - Visit [https://www.omdbapi.com/apikey.aspx](https://www.omdbapi.com/apikey.aspx)
   - Sign up for a free account
   - Check your email for the API key activation link
   - Copy your API key

2. **Setup the project**

```bash
nvm use 20.11.1
npm install
cp .env.example .env
# Edit .env and add your OMDb API key to OMDB_API_KEY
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
- `Movie.owner` – admin-only field (requires JWT with admin role)

## Authentication

Some fields require authentication via JWT tokens passed in the `Authorization` header.

### Setup

1. Add a JWT secret to your `.env` file:
   ```
   JWT_SECRET=your-secret-key-minimum-32-characters
   ```

2. Generate a token using the provided script:
   ```bash
   npm run generate:token         # Generate admin token (default)
   npm run generate:token user    # Generate user token
   npm run generate:token guest   # Generate guest token
   ```

3. Include the token in your GraphQL requests:
   ```bash
   curl -X POST http://localhost:4000/ \
     -H "Content-Type: application/json" \
     -H "Authorization: Bearer <your-token>" \
     -d '{"query": "{ localMovies { title owner } }"}'
   ```

### Protected Fields

- `Movie.owner` – requires admin role. Returns `FORBIDDEN` error for non-admin users.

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

The project includes comprehensive test coverage using Vitest:

```bash
# Run all tests
npm test

# Run tests in watch mode
npm run test:watch

# Run tests with UI
npm run test:ui

# Run tests with coverage
npm run test:coverage
```

**Test Coverage:**
- Unit tests for data sources (SQLite, OMDb)
- Unit tests for validation utilities
- Integration tests for all GraphQL queries and mutations
- Tests for logging plugin functionality

All tests use in-memory SQLite databases and mocked OMDb clients to avoid external dependencies.

## Load Testing

Stress test the GraphQL server using [autocannon](https://github.com/mcollina/autocannon):

```bash
# Start the server first
npm run dev

# In another terminal, run the load test
npm run load-test
```

**Options:**
- `--connections <n>` - Number of concurrent connections (default: 100)
- `--duration <s>` - Test duration in seconds (default: 10)
- `--scenario <name>` - Test scenario to run (default: localMovies)
- `--url <url>` - Target URL (default: http://localhost:4000/graphql)

**Available scenarios:**
- `localMovies` - Query all local movies (read load)
- `searchOmdb` - Search OMDb API (external API stress)
- `addMovie` - Insert movies (write mutation flood)

**Examples:**
```bash
# Run with custom settings
npm run load-test -- --connections 50 --duration 30

# Test OMDb search endpoint
npm run load-test -- --scenario searchOmdb

# Test write mutations
npm run load-test -- --scenario addMovie --connections 10
```

## Troubleshooting

- **`npx`/`npm` errors referencing `node:path`** – ensure the active Node runtime is ≥ 18 (e.g., `nvm use 20.11.1`).
- **OMDb errors** – the API key is required. Get a free key at [https://www.omdbapi.com/apikey.aspx](https://www.omdbapi.com/apikey.aspx) and add it to your `.env` file.
- **SQLite file location** – set `DATABASE_PATH` in `.env` to change the DB location.
