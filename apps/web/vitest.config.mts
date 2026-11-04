import path from "node:path";
import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    environment: "node",
    exclude: ["**/node_modules/**", "**/.worktrees/**", "**/.kilo/**", "**/dist/**"],
    setupFiles: [path.resolve(__dirname, "./vitest.setup.ts")],
  },
  resolve: {
    alias: {
      "@": fileURLToPath(new URL(".", import.meta.url)),
      "cloudflare:workers": path.resolve(__dirname, "../../vitest-stubs/cloudflare-workers.ts"),
      "server-only": path.resolve(__dirname, "../../vitest-stubs/server-only.ts"),
      "@spineworkspace/cloudflare-adapters": path.resolve(__dirname, "../../packages/cloudflare-adapters/src/index.ts"),
    },
  },
});
