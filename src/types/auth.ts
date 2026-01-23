export interface JwtPayload {
  sub: string;
  email?: string;
  role: UserRole;
  iat?: number;
  exp?: number;
}

export type UserRole = 'admin' | 'user' | 'guest';

export interface AuthenticatedUser {
  id: string;
  email?: string;
  role: UserRole;
}
