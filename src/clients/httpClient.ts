import { fetch } from 'undici';

export type QueryParameters = Record<string, string | number | boolean | null | undefined>;

export interface HttpClientConfig {
  baseUrl: string;
  defaultHeaders?: Record<string, string>;
  defaultQuery?: QueryParameters;
}

export interface GetOptions {
  query?: QueryParameters;
  headers?: Record<string, string>;
}

export class HttpClientError extends Error {
  status?: number;
  statusText?: string;
  url?: string;
  body?: string;

  constructor(message: string, options: Partial<HttpClientError> = {}) {
    super(message);
    this.name = 'HttpClientError';
    this.status = options.status;
    this.statusText = options.statusText;
    this.url = options.url;
    this.body = options.body;
  }
}

export class HttpClient {
  private readonly baseUrl: string;
  private readonly defaultHeaders: Record<string, string>;
  private readonly defaultQuery: QueryParameters;

  constructor({ baseUrl, defaultHeaders = {}, defaultQuery = {} }: HttpClientConfig) {
    if (!baseUrl) {
      throw new Error('HttpClient requires a baseUrl');
    }

    this.baseUrl = baseUrl.endsWith('/') ? baseUrl : `${baseUrl}/`;
    this.defaultHeaders = { ...defaultHeaders };
    this.defaultQuery = { ...defaultQuery };
  }

  private buildUrl(path = '', query: QueryParameters = {}): URL {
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

  async get<T = unknown>(path = '', { query = {}, headers = {} }: GetOptions = {}): Promise<T> {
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
      return (await response.json()) as T;
    }

    return (await response.text()) as unknown as T;
  }
}
