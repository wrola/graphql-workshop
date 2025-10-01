import { HttpClient } from './httpClient.js';

let omdbClient: HttpClient | null = null;

export function getOmdbClient(): HttpClient {
  if (!omdbClient) {
    const apiKey = process.env.OMDB_API_KEY;
    if (!apiKey) {
      throw new Error('OMDB_API_KEY is not configured. Set it in your environment or .env file.');
    }

    omdbClient = new HttpClient({
      baseUrl: 'http://www.omdbapi.com/',
      defaultQuery: { apikey: apiKey },
    });
  }

  return omdbClient;
}
