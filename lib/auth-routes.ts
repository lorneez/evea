import { setupConvexAuthServer } from "@convex-dev/auth/ssr";
import { api } from "@/convex/_generated/api";

/** The sign-in, refresh and sign-out handlers mounted under app/auth/. */
export const authRoutes = setupConvexAuthServer({
  convexUrl: process.env.NEXT_PUBLIC_CONVEX_URL!,
  refreshSession: api.auth.refreshSession,
  signOut: api.auth.signOut,
  // only functions that start a session belong here
  signIn: [api.auth.signInWithEmailPassword, api.auth.completeSignUpWithEmailPassword, api.auth.completePasswordRecovery],
  cookieOptions: { secure: process.env.NODE_ENV === "production" },
});
