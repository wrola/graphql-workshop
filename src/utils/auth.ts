import jwt from 'jsonwebtoken';
import { GraphQLError } from 'graphql';
import type { AuthenticatedUser, JwtPayload, UserRole } from '../types/auth.js';

/**
 * Verifies a JWT token and extracts user information.
 * Returns null if token is missing or invalid (allows unauthenticated access).
 */
export function verifyToken(authHeader: string | undefined): AuthenticatedUser | null {
  if (!authHeader) {
    return null;
  }

  const parts = authHeader.split(' ');
  if (parts.length !== 2 || parts[0] !== 'Bearer') {
    return null;
  }

  const token = parts[1];
  if (!token) {
    return null;
  }

  const jwtSecret = process.env.JWT_SECRET;
  if (!jwtSecret) {
    throw new Error('JWT_SECRET is not configured');
  }

  try {
    const decoded = jwt.verify(token, jwtSecret) as JwtPayload;

    return {
      id: decoded.sub,
      email: decoded.email,
      role: decoded.role || 'user',
    };
  } catch {
    return null;
  }
}

/**
 * Checks if user has the required role.
 */
export function hasRole(user: AuthenticatedUser | null, requiredRole: UserRole): boolean {
  if (!user) {
    return false;
  }

  if (user.role === 'admin') {
    return true;
  }

  return user.role === requiredRole;
}

/**
 * Authorization helper that throws a GraphQL error if user lacks required role.
 */
export function requireRole(user: AuthenticatedUser | null, requiredRole: UserRole): void {
  if (!hasRole(user, requiredRole)) {
    throw new GraphQLError('Not authorized to access this field', {
      extensions: {
        code: 'FORBIDDEN',
        requiredRole,
        userRole: user?.role ?? 'unauthenticated',
      },
    });
  }
}
