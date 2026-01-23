import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import jwt from 'jsonwebtoken';
import { verifyToken, hasRole, requireRole } from './auth.js';

const TEST_SECRET = 'test-secret-key-for-testing-purposes';

describe('auth utilities', () => {
  beforeEach(() => {
    vi.stubEnv('JWT_SECRET', TEST_SECRET);
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  describe('verifyToken', () => {
    it('returns null for missing authorization header', () => {
      expect(verifyToken(undefined)).toBeNull();
    });

    it('returns null for empty authorization header', () => {
      expect(verifyToken('')).toBeNull();
    });

    it('returns null for malformed authorization header', () => {
      expect(verifyToken('InvalidHeader')).toBeNull();
      expect(verifyToken('Basic abc123')).toBeNull();
      expect(verifyToken('Bearer')).toBeNull();
    });

    it('returns user for valid token', () => {
      const token = jwt.sign(
        { sub: 'user-123', email: 'test@example.com', role: 'admin' },
        TEST_SECRET
      );

      const user = verifyToken(`Bearer ${token}`);

      expect(user).toEqual({
        id: 'user-123',
        email: 'test@example.com',
        role: 'admin',
      });
    });

    it('returns null for expired token', () => {
      const token = jwt.sign(
        { sub: 'user-123', role: 'user' },
        TEST_SECRET,
        { expiresIn: '-1h' }
      );

      expect(verifyToken(`Bearer ${token}`)).toBeNull();
    });

    it('returns null for invalid signature', () => {
      const token = jwt.sign(
        { sub: 'user-123', role: 'user' },
        'wrong-secret'
      );

      expect(verifyToken(`Bearer ${token}`)).toBeNull();
    });

    it('defaults role to user if not provided in token', () => {
      const token = jwt.sign({ sub: 'user-123' }, TEST_SECRET);

      const user = verifyToken(`Bearer ${token}`);

      expect(user?.role).toBe('user');
    });

    it('throws if JWT_SECRET is not configured', () => {
      vi.stubEnv('JWT_SECRET', '');

      const token = jwt.sign({ sub: 'user-123' }, TEST_SECRET);

      expect(() => verifyToken(`Bearer ${token}`)).toThrow('JWT_SECRET is not configured');
    });
  });

  describe('hasRole', () => {
    it('returns false for null user', () => {
      expect(hasRole(null, 'admin')).toBe(false);
      expect(hasRole(null, 'user')).toBe(false);
    });

    it('returns true when user has exact role', () => {
      expect(hasRole({ id: '1', role: 'admin' }, 'admin')).toBe(true);
      expect(hasRole({ id: '1', role: 'user' }, 'user')).toBe(true);
    });

    it('admin role has access to all roles', () => {
      expect(hasRole({ id: '1', role: 'admin' }, 'user')).toBe(true);
      expect(hasRole({ id: '1', role: 'admin' }, 'guest')).toBe(true);
    });

    it('user role does not have admin access', () => {
      expect(hasRole({ id: '1', role: 'user' }, 'admin')).toBe(false);
    });
  });

  describe('requireRole', () => {
    it('throws FORBIDDEN error for null user', () => {
      expect(() => requireRole(null, 'admin')).toThrow('Not authorized to access this field');

      try {
        requireRole(null, 'admin');
      } catch (error: unknown) {
        const graphqlError = error as { extensions?: { code?: string; userRole?: string } };
        expect(graphqlError.extensions?.code).toBe('FORBIDDEN');
        expect(graphqlError.extensions?.userRole).toBe('unauthenticated');
      }
    });

    it('throws FORBIDDEN error for insufficient role', () => {
      expect(() => requireRole({ id: '1', role: 'user' }, 'admin')).toThrow();

      try {
        requireRole({ id: '1', role: 'user' }, 'admin');
      } catch (error: unknown) {
        const graphqlError = error as { extensions?: { code?: string; userRole?: string } };
        expect(graphqlError.extensions?.code).toBe('FORBIDDEN');
        expect(graphqlError.extensions?.userRole).toBe('user');
      }
    });

    it('does not throw for authorized access', () => {
      expect(() => requireRole({ id: '1', role: 'admin' }, 'admin')).not.toThrow();
      expect(() => requireRole({ id: '1', role: 'admin' }, 'user')).not.toThrow();
    });
  });
});
