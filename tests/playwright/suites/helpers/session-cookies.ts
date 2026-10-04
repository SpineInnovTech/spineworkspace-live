import type { BrowserContext } from "@playwright/test";

/** Must match `playwright.config.ts` baseURL (localhost ≠ 127.0.0.1 for cookies). */
export function appOrigin(): string {
  return process.env.BASE_URL || "http://localhost:3000";
}

export async function setIwSessionCookie(
  context: BrowserContext,
  value: string
): Promise<void> {
  await context.addCookies([
    {
      name: "iw_session",
      value,
      url: appOrigin(),
    },
  ]);
}
