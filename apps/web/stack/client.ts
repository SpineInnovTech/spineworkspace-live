import { StackClientApp } from "@stackframe/stack";

/**
 * Stack Auth client app.
 *
 * Project credentials are read from the environment:
 *   NEXT_PUBLIC_STACK_PROJECT_ID
 *   NEXT_PUBLIC_STACK_PUBLISHABLE_CLIENT_KEY
 *
 * Build-safety: StackClientApp throws at construction if the project ID is
 * missing/invalid. Deploy environments do not always have the Stack keys set
 * (mirroring the old ConditionalClerkProvider guard), and this module is
 * imported by the root layout — so fall back to a well-formed placeholder when
 * env is absent. Pages are `force-dynamic`, so no auth call runs at build time;
 * real credentials are used whenever the environment provides them.
 */
const PLACEHOLDER_PROJECT_ID = "e0000000-0000-4000-8000-000000000000";

export const stackProjectConfigured = Boolean(process.env.NEXT_PUBLIC_STACK_PROJECT_ID);

export const stackClientApp = new StackClientApp({
  tokenStore: "nextjs-cookie",
  projectId: process.env.NEXT_PUBLIC_STACK_PROJECT_ID || PLACEHOLDER_PROJECT_ID,
  publishableClientKey:
    process.env.NEXT_PUBLIC_STACK_PUBLISHABLE_CLIENT_KEY || "pck_placeholder",
  urls: {
    signIn: "/login",
    signUp: "/signup",
    afterSignIn: "/dashboard",
    afterSignUp: "/onboarding",
    afterSignOut: "/",
    handler: "/handler",
  },
});
