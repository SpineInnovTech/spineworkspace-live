import { createRequire } from "node:module";
import { dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

// Pin React to this app's copy so a component and its renderer never come from different copies.
const require = createRequire(import.meta.url);
const reactDir = dirname(require.resolve("react/package.json"));
const reactDomDir = dirname(require.resolve("react-dom/package.json"));

export default defineConfig({
  esbuild: { jsx: "automatic" },
  test: {
    environment: "node",
    exclude: ["**/node_modules/**", "**/.next/**", "**/dist/**"],
  },
  resolve: {
    dedupe: ["react", "react-dom"],
    alias: {
      "@": fileURLToPath(new URL("./src", import.meta.url)),
      "@spineworkspace/config/runtime-url-binding": fileURLToPath(
        new URL("../../packages/config/src/runtime-url-binding.ts", import.meta.url),
      ),
      "server-only": fileURLToPath(new URL("./src/test/server-only-stub.ts", import.meta.url)),
      react: reactDir,
      "react-dom": reactDomDir,
    },
  },
});
