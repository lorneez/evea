import { setupConvexAuthNextjs } from "@convex-dev/auth/ssr/nextjs";
import { api } from "@/convex/_generated/api";

/** Server-side session helpers. The refresh token lives in an httpOnly cookie. */
export const { convexAuthNextjsProxy, convexAuthNextjsAccessToken, ConvexAuthNextjsServerProvider } =
  setupConvexAuthNextjs({
    convexUrl: process.env.NEXT_PUBLIC_CONVEX_URL!,
    refreshSession: api.auth.refreshSession,
    isAuthenticated: api.auth.isAuthenticated,
  });
