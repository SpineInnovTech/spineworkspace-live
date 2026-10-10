import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    exclude: [
      "**/node_modules/**",
      "**/dist/**",
      "**/spineworkspace-ai-workspace/**",
      "**/packages/integration-tests/**",
      "**/apps/web/**",
      "**/apps/web.old/**",
      "**/apps/web-backup-*/**",
      "**/apps/web-frontend-reference/**",
      "**/apps/mobile/**",
      "**/*.spec.ts",
      "**/activation.test.ts",
      "**/.iw/**",
      "**/.agents/**",
      "**/.{git,cache,output,temp}/**",
      "**/.kilo/**",
      // PR #43 integration/E2E suites — require deployed infra
      "**/tests/e2e/**",
      "**/tests/edge/**",
      "**/tests/functional/**",
      "**/tests/thesis/**",
      "**/*.test.mjs",
      "**/services/iw-agent-runtime/src/ecosystem/continuity.test.ts",
    ],
  },
});
