/** Runtime configuration for the identity application, read from the Worker environment only. */

export function signInIssuer(): string {
  return process.env.CLERK_ISSUER ?? "https://clerk.spineworkspace.com";
}

/** Application-scoped session cookie: this app never reads another application's cookie. */
export const SESSION_COOKIE = "spine_one_auth_session";

/** The Gateway is the only place a token becomes an actor. */
export function gatewayOrigin(): string {
  return process.env.IW_GATEWAY_URL ?? "https://gateway.spineworkspace.com";
}
