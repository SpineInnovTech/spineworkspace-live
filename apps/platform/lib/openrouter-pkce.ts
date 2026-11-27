/**
 * Browser half of "Connect OpenRouter" (OAuth PKCE, S256).
 *
 * The code verifier is a one-time secret: it lives in sessionStorage only, so
 * it never outlives the tab or leaks to other tabs. This module never sees or
 * stores an OpenRouter API key — the code is handed to the Platform, which
 * exchanges it server-side (ADR-2026-11-16-05).
 */
export const OPENROUTER_VERIFIER_KEY = "spine.openrouter.code_verifier";
export const OPENROUTER_AUTHORIZE_URL = "https://openrouter.ai/auth";

export function base64Url(bytes: Uint8Array): string {
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

export function generateCodeVerifier(): string {
  return base64Url(crypto.getRandomValues(new Uint8Array(32)));
}

export async function s256Challenge(verifier: string): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(verifier));
  return base64Url(new Uint8Array(digest));
}

export function openRouterAuthorizeUrl(callbackUrl: string, challenge: string): string {
  return `${OPENROUTER_AUTHORIZE_URL}?${new URLSearchParams({
    callback_url: callbackUrl,
    code_challenge: challenge,
    code_challenge_method: "S256",
  })}`;
}

/** Stores a fresh verifier and returns the OpenRouter URL to navigate to. */
export async function beginOpenRouterConnect(
  callbackUrl: string,
  storage: Pick<Storage, "setItem"> = sessionStorage
): Promise<string> {
  const verifier = generateCodeVerifier();
  storage.setItem(OPENROUTER_VERIFIER_KEY, verifier);
  return openRouterAuthorizeUrl(callbackUrl, await s256Challenge(verifier));
}

/**
 * Returns the pending callback only when this tab started the flow, so an
 * unrelated `?code=` on the page is never consumed. Removes the verifier.
 */
export function takeOpenRouterCallback(
  search: string,
  storage: Pick<Storage, "getItem" | "removeItem"> = sessionStorage
): { code: string; codeVerifier: string } | null {
  const verifier = storage.getItem(OPENROUTER_VERIFIER_KEY);
  const code = new URLSearchParams(search).get("code");
  if (!verifier || !code) return null;
  storage.removeItem(OPENROUTER_VERIFIER_KEY);
  return { code, codeVerifier: verifier };
}
