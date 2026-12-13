import { setupConvexAuth } from "@convex-dev/auth/server";
import { setupEmailPassword } from "@convex-dev/auth/methods/email-password/server";
import { makeFunctionReference } from "convex/server";
import { components, internal } from "./_generated/api";

/** The origin the emailed links open. Set SITE_URL on each deployment. */
const SITE_URL = process.env.SITE_URL ?? "http://localhost:3000";

/** Our own wrapper (mail.ts) in place of Resend's `sendEmail`. Named by string
 *  because a typed `internal.mail.send` here would make the types circular. */
const sendEmail = makeFunctionReference<"mutation">("mail:send") as unknown as Parameters<
  typeof setupEmailPassword
>[1]["emailSender"]["sendEmail"];

const auth = setupConvexAuth({ component: components.auth });
export const { signOut, refreshSession, isAuthenticated } = auth;

export const {
  signUpWithEmailPassword,
  completeSignUpWithEmailPassword,
  signInWithEmailPassword,
  changePassword,
  startPasswordRecovery,
  checkPasswordRecovery,
  completePasswordRecovery,
} = setupEmailPassword(auth, {
  component: components.authEmail,
  passwordComponent: components.authPassword,
  emailSender: {
    kind: "resend",
    sendEmail,
    apiKey: process.env.RESEND_API_KEY ?? "not-configured",
    from: process.env.SENDER_EMAIL ? `evéa <${process.env.SENDER_EMAIL}>` : "evéa <onboarding@resend.dev>",
  },
  urls: {
    signUp: `${SITE_URL}/validate-email`,
    changeEmail: `${SITE_URL}/account`,
    recovery: `${SITE_URL}/reset-password`,
  },
}).attachUserCallbacks({
  createUser: internal.users.createUser,
  onSignIn: internal.users.onSignIn,
});
