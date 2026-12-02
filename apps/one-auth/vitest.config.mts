import { defineConfig } from "vitest/config";
import { fileURLToPath } from "node:url";

/**
 * Tests import workspace packages from source. The app itself depends on the built packages (see package.json); the
 * alias keeps the test run independent of whether a build has happened yet.
 */
export default defineConfig({
  resolve: {
    alias: {
      "@spineworkspace/session": fileURLToPath(new URL("../../packages/session/src/index.ts", import.meta.url)),
      "@spineworkspace/workbench-config": fileURLToPath(new URL("../../packages/workbench-config/src/index.ts", import.meta.url)),
      "@": fileURLToPath(new URL(".", import.meta.url)),
    },
  },
});
