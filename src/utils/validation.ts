export class ValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'ValidationError';
  }
}

export function validateTitle(title: string | undefined | null): void {
  if (!title || title.trim().length === 0) {
    throw new ValidationError('Title is required and cannot be empty');
  }

  if (title.length > 500) {
    throw new ValidationError('Title must not exceed 500 characters');
  }
}

export function validateYear(year: number | undefined | null): void {
  if (year === undefined || year === null) {
    return;
  }

  if (!Number.isInteger(year)) {
    throw new ValidationError('Year must be an integer');
  }

  if (year < 1800 || year > 2100) {
    throw new ValidationError('Year must be between 1800 and 2100');
  }
}

export function validateImdbId(imdbId: string | undefined | null): void {
  if (!imdbId) {
    return;
  }

  const imdbIdPattern = /^tt\d{7,8}$/;
  if (!imdbIdPattern.test(imdbId)) {
    throw new ValidationError('Invalid IMDb ID format (expected: tt followed by 7-8 digits)');
  }
}

export function validatePage(page: number | undefined | null): void {
  if (page === undefined || page === null) {
    return;
  }

  if (!Number.isInteger(page) || page < 1) {
    throw new ValidationError('Page must be a positive integer');
  }

  if (page > 100) {
    throw new ValidationError('Page must not exceed 100');
  }
}
