import { describe, it, expect } from 'vitest';
import {
  ValidationError,
  validateTitle,
  validateYear,
  validateImdbId,
  validatePage,
} from './validation.js';

describe('validation utilities', () => {
  describe('validateTitle', () => {
    it('should pass for valid titles', () => {
      expect(() => validateTitle('The Matrix')).not.toThrow();
      expect(() => validateTitle('A')).not.toThrow();
      expect(() => validateTitle('A'.repeat(500))).not.toThrow();
    });

    it('should throw for empty or missing titles', () => {
      expect(() => validateTitle('')).toThrow(ValidationError);
      expect(() => validateTitle('   ')).toThrow(ValidationError);
      expect(() => validateTitle(null)).toThrow(ValidationError);
      expect(() => validateTitle(undefined)).toThrow(ValidationError);
    });

    it('should throw for titles exceeding 500 characters', () => {
      expect(() => validateTitle('A'.repeat(501))).toThrow(ValidationError);
      expect(() => validateTitle('A'.repeat(501))).toThrow('Title must not exceed 500 characters');
    });
  });

  describe('validateYear', () => {
    it('should pass for valid years', () => {
      expect(() => validateYear(1999)).not.toThrow();
      expect(() => validateYear(1800)).not.toThrow();
      expect(() => validateYear(2100)).not.toThrow();
    });

    it('should pass for null or undefined', () => {
      expect(() => validateYear(null)).not.toThrow();
      expect(() => validateYear(undefined)).not.toThrow();
    });

    it('should throw for years out of range', () => {
      expect(() => validateYear(1799)).toThrow(ValidationError);
      expect(() => validateYear(2101)).toThrow(ValidationError);
      expect(() => validateYear(1799)).toThrow('Year must be between 1800 and 2100');
    });

    it('should throw for non-integer years', () => {
      expect(() => validateYear(1999.5)).toThrow(ValidationError);
      expect(() => validateYear(1999.5)).toThrow('Year must be an integer');
    });
  });

  describe('validateImdbId', () => {
    it('should pass for valid IMDb IDs', () => {
      expect(() => validateImdbId('tt0133093')).not.toThrow();
      expect(() => validateImdbId('tt1234567')).not.toThrow();
      expect(() => validateImdbId('tt12345678')).not.toThrow();
    });

    it('should pass for null or undefined', () => {
      expect(() => validateImdbId(null)).not.toThrow();
      expect(() => validateImdbId(undefined)).not.toThrow();
    });

    it('should throw for invalid IMDb ID formats', () => {
      expect(() => validateImdbId('123456')).toThrow(ValidationError);
      expect(() => validateImdbId('tt123')).toThrow(ValidationError);
      expect(() => validateImdbId('tt123456789')).toThrow(ValidationError);
      expect(() => validateImdbId('nm0000123')).toThrow(ValidationError);
      expect(() => validateImdbId('tt123456')).toThrow('Invalid IMDb ID format');
    });
  });

  describe('validatePage', () => {
    it('should pass for valid page numbers', () => {
      expect(() => validatePage(1)).not.toThrow();
      expect(() => validatePage(50)).not.toThrow();
      expect(() => validatePage(100)).not.toThrow();
    });

    it('should pass for null or undefined', () => {
      expect(() => validatePage(null)).not.toThrow();
      expect(() => validatePage(undefined)).not.toThrow();
    });

    it('should throw for pages less than 1', () => {
      expect(() => validatePage(0)).toThrow(ValidationError);
      expect(() => validatePage(-1)).toThrow(ValidationError);
      expect(() => validatePage(0)).toThrow('Page must be a positive integer');
    });

    it('should throw for pages exceeding 100', () => {
      expect(() => validatePage(101)).toThrow(ValidationError);
      expect(() => validatePage(101)).toThrow('Page must not exceed 100');
    });

    it('should throw for non-integer pages', () => {
      expect(() => validatePage(1.5)).toThrow(ValidationError);
      expect(() => validatePage(1.5)).toThrow('Page must be a positive integer');
    });
  });
});
