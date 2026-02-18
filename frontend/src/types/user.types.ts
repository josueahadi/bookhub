export type UserRole = 'user' | 'admin';

export interface User {
  _id: string;
  name: string;
  email: string;
  role: UserRole;
}

export interface AuthTokenPayload {
  id: string;
  email: string;
  role: UserRole;
  exp: number;
}
