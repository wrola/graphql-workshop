import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import type { HttpClient } from '../clients/httpClient.js';
import { OmdbDataSource } from './omdbDataSource.js';

describe('OmdbDataSource', () => {
  let mockHttpClient: HttpClient;
  let dataSource: OmdbDataSource;

  beforeEach(() => {
    mockHttpClient = {
      get: vi.fn(),
    } as unknown as HttpClient;
    dataSource = new OmdbDataSource(mockHttpClient);
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  describe('searchMovies', () => {
    it('should search movies successfully', async () => {
      const mockResponse = {
        Search: [
          {
            imdbID: 'tt0133093',
            Title: 'The Matrix',
            Year: '1999',
            Type: 'movie',
            Poster: 'https://example.com/poster.jpg',
          },
        ],
        totalResults: '1',
        Response: 'True',
      };

      vi.mocked(mockHttpClient.get).mockResolvedValue(mockResponse);

      const result = await dataSource.searchMovies({ title: 'Matrix' });

      expect(result.totalResults).toBe(1);
      expect(result.items).toHaveLength(1);
      expect(result.items[0].title).toBe('The Matrix');
      expect(result.items[0].imdbId).toBe('tt0133093');
      expect(result.error).toBeNull();
      expect(mockHttpClient.get).toHaveBeenCalledWith('', {
        query: {
          s: 'Matrix',
          y: undefined,
          type: undefined,
          page: 1,
        },
      });
    });

    it('should handle search with year and type filters', async () => {
      const mockResponse = {
        Search: [],
        totalResults: '0',
        Response: 'True',
      };

      vi.mocked(mockHttpClient.get).mockResolvedValue(mockResponse);

      await dataSource.searchMovies({
        title: 'Matrix',
        year: 1999,
        type: 'movie',
        page: 2,
      });

      expect(mockHttpClient.get).toHaveBeenCalledWith('', {
        query: {
          s: 'Matrix',
          y: 1999,
          type: 'movie',
          page: 2,
        },
      });
    });

    it('should handle OMDb API errors', async () => {
      const mockResponse = {
        Response: 'False',
        Error: 'Movie not found!',
      };

      vi.mocked(mockHttpClient.get).mockResolvedValue(mockResponse);

      const result = await dataSource.searchMovies({ title: 'NonexistentMovie' });

      expect(result.totalResults).toBe(0);
      expect(result.items).toEqual([]);
      expect(result.error).toBe('Movie not found!');
    });

    it('should throw error when title is missing', async () => {
      await expect(
        dataSource.searchMovies({ title: '' }),
      ).rejects.toThrow('title is required for OMDb search');
    });

    it('should filter out invalid movies from results', async () => {
      const mockResponse = {
        Search: [
          { imdbID: 'tt0133093', Title: 'The Matrix', Year: '1999' },
          { imdbID: '', Title: '', Year: '1999' }, // Invalid
          { imdbID: 'tt0234215', Title: 'The Matrix Reloaded', Year: '2003' },
        ],
        totalResults: '3',
        Response: 'True',
      };

      vi.mocked(mockHttpClient.get).mockResolvedValue(mockResponse);

      const result = await dataSource.searchMovies({ title: 'Matrix' });

      expect(result.items).toHaveLength(2);
      expect(result.items[0].title).toBe('The Matrix');
      expect(result.items[1].title).toBe('The Matrix Reloaded');
    });
  });

  describe('getMovieById', () => {
    it('should fetch movie by IMDb ID', async () => {
      const mockResponse = {
        imdbID: 'tt0133093',
        Title: 'The Matrix',
        Year: '1999',
        Director: 'Lana Wachowski, Lilly Wachowski',
        Plot: 'A computer hacker learns...',
        Response: 'True',
      };

      vi.mocked(mockHttpClient.get).mockResolvedValue(mockResponse);

      const movie = await dataSource.getMovieById('tt0133093');

      expect(movie).toBeTruthy();
      expect(movie?.title).toBe('The Matrix');
      expect(movie?.imdbId).toBe('tt0133093');
      expect(movie?.year).toBe(1999);
      expect(movie?.director).toBe('Lana Wachowski, Lilly Wachowski');
      expect(mockHttpClient.get).toHaveBeenCalledWith('', {
        query: { i: 'tt0133093', plot: 'full' },
      });
    });

    it('should return null when movie not found', async () => {
      const mockResponse = {
        Response: 'False',
        Error: 'Incorrect IMDb ID.',
      };

      vi.mocked(mockHttpClient.get).mockResolvedValue(mockResponse);

      const movie = await dataSource.getMovieById('tt9999999');

      expect(movie).toBeNull();
    });

    it('should throw error when imdbId is missing', async () => {
      await expect(
        dataSource.getMovieById(''),
      ).rejects.toThrow('imdbId is required for OMDb lookup');
    });
  });

  describe('getMovieByTitle', () => {
    it('should fetch movie by title', async () => {
      const mockResponse = {
        imdbID: 'tt0133093',
        Title: 'The Matrix',
        Year: '1999',
        Response: 'True',
      };

      vi.mocked(mockHttpClient.get).mockResolvedValue(mockResponse);

      const movie = await dataSource.getMovieByTitle('The Matrix');

      expect(movie).toBeTruthy();
      expect(movie?.title).toBe('The Matrix');
      expect(mockHttpClient.get).toHaveBeenCalledWith('', {
        query: { t: 'The Matrix', y: undefined, plot: 'full' },
      });
    });

    it('should fetch movie by title and year', async () => {
      const mockResponse = {
        imdbID: 'tt0133093',
        Title: 'The Matrix',
        Year: '1999',
        Response: 'True',
      };

      vi.mocked(mockHttpClient.get).mockResolvedValue(mockResponse);

      await dataSource.getMovieByTitle('The Matrix', { year: 1999 });

      expect(mockHttpClient.get).toHaveBeenCalledWith('', {
        query: { t: 'The Matrix', y: 1999, plot: 'full' },
      });
    });

    it('should return null when movie not found', async () => {
      const mockResponse = {
        Response: 'False',
        Error: 'Movie not found!',
      };

      vi.mocked(mockHttpClient.get).mockResolvedValue(mockResponse);

      const movie = await dataSource.getMovieByTitle('Nonexistent Movie');

      expect(movie).toBeNull();
    });

    it('should throw error when title is missing', async () => {
      await expect(
        dataSource.getMovieByTitle(''),
      ).rejects.toThrow('title is required for OMDb lookup');
    });
  });
});
