import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    exclude: [
      "**/node_modules/**",
      "**/dist/**",
      "**/integratewise-ai-workspace/**",
      "**/packages/integration-tests/**",
      "**/apps/web/**",
      "**/apps/web.old/**",
      "**/*.spec.ts",
      "**/activation.test.ts",
      "**/.iw/**",
      "**/.agents/**",
      "**/.{git,cache,output,temp}/**",
    ],
  },
});
