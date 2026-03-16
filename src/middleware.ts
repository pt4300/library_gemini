import NextAuth from 'next-auth';
import { authBaseConfig } from '@/lib/auth-base';

/**
 * Middleware uses the base auth config (no Prisma, Edge-safe).
 * The `authorized` callback in authBaseConfig handles route protection.
 */
export default NextAuth(authBaseConfig).auth;

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico|fonts|images).*)'],
};
