import NextAuth from 'next-auth';
import { authConfig } from './auth-config';

// Full auth with Credentials provider (server-only, uses Prisma)
// This is used by API routes and Server Components
export const { handlers, auth, signIn, signOut } = NextAuth(authConfig);
