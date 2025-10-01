import { fetch } from 'undici';
export class HttpClientError extends Error {
    constructor(message, options = {}) {
        super(message);
        this.name = 'HttpClientError';
        this.status = options.status;
        this.statusText = options.statusText;
        this.url = options.url;
        this.body = options.body;
    }
}
export class HttpClient {
    constructor({ baseUrl, defaultHeaders = {}, defaultQuery = {} }) {
        if (!baseUrl) {
            throw new Error('HttpClient requires a baseUrl');
        }
        this.baseUrl = baseUrl.endsWith('/') ? baseUrl : `${baseUrl}/`;
        this.defaultHeaders = { ...defaultHeaders };
        this.defaultQuery = { ...defaultQuery };
    }
    buildUrl(path = '', query = {}) {
        const url = new URL(path, this.baseUrl);
        const finalQuery = { ...this.defaultQuery, ...query };
        for (const [key, value] of Object.entries(finalQuery)) {
            if (value === undefined || value === null || value === '') {
                continue;
            }
            url.searchParams.append(key, String(value));
        }
        return url;
    }
    async get(path = '', { query = {}, headers = {} } = {}) {
        const url = this.buildUrl(path, query);
        const response = await fetch(url, {
            method: 'GET',
            headers: { ...this.defaultHeaders, ...headers },
        });
        if (!response.ok) {
            const body = await response.text();
            throw new HttpClientError(`Request to ${url.toString()} failed with status ${response.status}`, {
                status: response.status,
                statusText: response.statusText,
                url: url.toString(),
                body,
            });
        }
        const contentType = response.headers.get('content-type') ?? '';
        if (contentType.includes('application/json')) {
            return (await response.json());
        }
        return (await response.text());
    }
}
