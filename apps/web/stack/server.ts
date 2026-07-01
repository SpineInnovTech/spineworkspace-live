import "server-only";
import { StackServerApp } from "@stackframe/stack";
import { stackClientApp } from "./client";

/**
 * Stack Auth server app.
 *
 * Inherits the client configuration (token store + urls) and additionally
 * reads the secret server key from the environment:
 *   STACK_SECRET_SERVER_KEY
 */
export const stackServerApp = new StackServerApp({
  inheritsFrom: stackClientApp,
});
