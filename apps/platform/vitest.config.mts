import path from "node:path";
import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    environment: "node",
    exclude: ["**/node_modules/**", "**/.next/**", "**/.open-next/**", "**/.wrangler/**", "**/dist/**"],
  },
  resolve: {
    alias: {
      "@": fileURLToPath(new URL(".", import.meta.url)),
      "@spineworkspace/cloudflare-adapters": path.resolve(__dirname, "../../packages/cloudflare-adapters/src/index.ts"),
      "@spineworkspace/spine-fabric-ui": path.resolve(__dirname, "../../packages/spine-fabric-ui/src/index.ts"),
      "@spineworkspace/types": path.resolve(__dirname, "../../packages/types/src/index.ts"),
    },
  },
});