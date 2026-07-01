import "server-only";
import { StackServerApp } from "@stackframe/stack";

/**
 * Stack Auth server app.
 *
 * Reads credentials from the environment:
 *   NEXT_PUBLIC_STACK_PROJECT_ID
 *   NEXT_PUBLIC_STACK_PUBLISHABLE_CLIENT_KEY
 *   STACK_SECRET_SERVER_KEY
 *
 * Build-safety: like the client app, fall back to a well-formed placeholder
 * when env is absent so importing this module never throws during a build that
 * lacks the Stack keys. Real credentials are used whenever provided.
 */
const PLACEHOLDER_PROJECT_ID = "e0000000-0000-4000-8000-000000000000";

export const stackServerApp = new StackServerApp({
  tokenStore: "nextjs-cookie",
  projectId: process.env.NEXT_PUBLIC_STACK_PROJECT_ID || PLACEHOLDER_PROJECT_ID,
  publishableClientKey:
    process.env.NEXT_PUBLIC_STACK_PUBLISHABLE_CLIENT_KEY || "pck_placeholder",
  secretServerKey: process.env.STACK_SECRET_SERVER_KEY || "ssk_placeholder",
  urls: {
    signIn: "/login",
    signUp: "/signup",
    afterSignIn: "/dashboard",
    afterSignUp: "/onboarding",
    afterSignOut: "/",
    handler: "/handler",
  },
});
