import { StackClientApp } from "@stackframe/stack";

/**
 * Stack Auth client app.
 *
 * Project credentials are read from the environment:
 *   NEXT_PUBLIC_STACK_PROJECT_ID
 *   NEXT_PUBLIC_STACK_PUBLISHABLE_CLIENT_KEY
 *
 * Auth surfaces are routed to the app's own pages so we keep the
 * IntegrateWise-branded login/signup screens instead of the hosted ones.
 */
export const stackClientApp = new StackClientApp({
  tokenStore: "nextjs-cookie",
  urls: {
    signIn: "/login",
    signUp: "/signup",
    afterSignIn: "/dashboard",
    afterSignUp: "/onboarding",
    afterSignOut: "/",
    handler: "/handler",
  },
});
