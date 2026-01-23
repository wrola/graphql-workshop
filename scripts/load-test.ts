import autocannon from 'autocannon';

// Parse CLI arguments
const args = process.argv.slice(2);
const getArg = (name: string, defaultValue: string): string => {
  const index = args.indexOf(`--${name}`);
  return index !== -1 && args[index + 1] ? args[index + 1] : defaultValue;
};

const connections = parseInt(getArg('connections', '100'), 10);
const duration = parseInt(getArg('duration', '10'), 10);
const scenario = getArg('scenario', 'localMovies');
const url = getArg('url', 'http://localhost:4000/graphql');

// GraphQL query payloads for different test scenarios
const scenarios: Record<string, { query: string; variables?: Record<string, unknown> }> = {
  localMovies: {
    query: `
      query LocalMovies {
        localMovies {
          id
          title
          releaseYear
          director
          imdbId
        }
      }
    `,
  },
  searchOmdb: {
    query: `
      query SearchOmdb($title: String!) {
        searchOmdb(title: $title) {
          totalResults
          results {
            imdbId
            title
            year
            type
            poster
          }
        }
      }
    `,
    variables: { title: 'Matrix' },
  },
  addMovie: {
    query: `
      mutation AddMovie($input: AddMovieInput!) {
        addMovie(input: $input) {
          id
          title
          releaseYear
          director
        }
      }
    `,
    variables: {
      input: {
        title: `Load Test Movie ${Date.now()}`,
        releaseYear: 2024,
        director: 'Test Director',
      },
    },
  },
};

const selectedScenario = scenarios[scenario];
if (!selectedScenario) {
  console.error(`Unknown scenario: ${scenario}`);
  console.error(`Available scenarios: ${Object.keys(scenarios).join(', ')}`);
  process.exit(1);
}

console.log('Load Test Configuration:');
console.log('------------------------');
console.log(`URL:         ${url}`);
console.log(`Connections: ${connections}`);
console.log(`Duration:    ${duration}s`);
console.log(`Scenario:    ${scenario}`);
console.log('------------------------\n');

async function runLoadTest() {
  const result = await autocannon({
    url,
    connections,
    duration,
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      query: selectedScenario.query,
      variables: selectedScenario.variables,
    }),
  });

  console.log('\nLoad Test Results:');
  console.log('==================');
  console.log(`Requests:     ${result.requests.total} total`);
  console.log(`Throughput:   ${result.requests.average} req/sec (avg)`);
  console.log(`Latency:      ${result.latency.average}ms avg, ${result.latency.p99}ms p99`);
  console.log(`Bytes:        ${(result.throughput.total / 1024 / 1024).toFixed(2)} MB total`);
  console.log(`Errors:       ${result.errors}`);
  console.log(`Timeouts:     ${result.timeouts}`);
  console.log(`Non-2xx:      ${result.non2xx}`);

  if (result.errors > 0 || result.non2xx > 0) {
    console.log('\nSome requests failed. Check server logs for details.');
  }
}

runLoadTest().catch((err) => {
  console.error('Load test error:', err);
  process.exit(1);
});
