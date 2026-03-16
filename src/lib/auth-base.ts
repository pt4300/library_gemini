import type { NextAuthConfig } from 'next-auth';

/**
 * Base auth configuration WITHOUT the Credentials provider.
 * This is safe to import in middleware (Edge runtime) since it
 * does NOT import Prisma or any Node.js-only modules.
 *
 * The Credentials `authorize` function is added in auth-config.ts
 * which is only used in server-side contexts.
 */
export const authBaseConfig = {
  providers: [],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id as string;
        token.role = (user as { role: string }).role;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.id as string;
        session.user.role = token.role as string;
      }
      return session;
    },
    authorized({ auth, request: { nextUrl } }) {
      const isLoggedIn = !!auth?.user;
      const isPublicRoute = ['/login', '/register'].some((route) =>
        nextUrl.pathname.startsWith(route)
      );
      const isAuthApi = nextUrl.pathname.startsWith('/api/auth');

      if (isAuthApi) return true;

      if (isPublicRoute) {
        if (isLoggedIn) {
          return Response.redirect(new URL('/', nextUrl));
        }
        return true;
      }

      if (!isLoggedIn) {
        return false; // NextAuth will redirect to signIn page
      }

      // RBAC: Admin-only routes
      const userRole = auth?.user?.role;
      const isAdminRoute = ['/users'].some((route) =>
        nextUrl.pathname.startsWith(route)
      );
      const isAdminApi = nextUrl.pathname.startsWith('/api/users');

      if ((isAdminRoute || isAdminApi) && userRole !== 'ADMIN') {
        return Response.redirect(new URL('/', nextUrl));
      }

      // Staff-only write operations on books API
      // Note: We can't check request method in authorized callback,
      // so we handle this in the API route handlers themselves
      return true;
    },
  },
  pages: {
    signIn: '/login',
  },
  session: {
    strategy: 'jwt' as const,
  },
} satisfies NextAuthConfig;
