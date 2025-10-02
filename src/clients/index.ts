import { HttpClient } from './httpClient.js';

export function createOmdbClient(apiKey?: string): HttpClient {
  const key = apiKey ?? process.env.OMDB_API_KEY;
  if (!key) {
    throw new Error('OMDB_API_KEY is not configured. Set it in your environment or .env file.');
  }

  return new HttpClient({
    baseUrl: 'http://www.omdbapi.com/',
    defaultQuery: { apikey: key },
  });
}
