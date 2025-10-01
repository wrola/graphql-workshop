import { HttpClient } from './httpClient.js';
let omdbClient = null;
export function getOmdbClient() {
    if (!omdbClient) {
        omdbClient = new HttpClient({
            baseUrl: 'http://www.omdbapi.com/',
        });
    }
    return omdbClient;
}
