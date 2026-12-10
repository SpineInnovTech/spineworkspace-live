import { defineConfig } from "vitest/config";

/**
 * Unit gate for apps/docs.
 *
 * Playwright owns browser journeys. Its specs call `test()` outside the
 * Playwright runner, so Vitest must never collect them — that failure mode
 * turns a green unit suite into a red `pnpm test` for the wrong reason.
 */
export default defineConfig({
  test: {
    environment: "node",
    exclude: [
      "**/node_modules/**",
      "**/.next/**",
      "**/.open-next/**",
      "**/.wrangler/**",
      "**/dist/**",
      "**/coverage/**",
      "tests/**",
      "e2e/**",
      "**/*.spec.ts",
      "**/*.spec.tsx",
    ],
  },
});
