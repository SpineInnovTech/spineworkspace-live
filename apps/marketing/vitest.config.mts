import { createRequire } from "node:module";
import { dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

// The workspace carries several React copies. The design-system pins its own,
// so a design-system component that calls a hook would run against a React
// that this app's react-dom never initialised ("reading 'useState'" of null).
// Pin the test run to this app's copies, as apps/platform-console does.
const require = createRequire(import.meta.url);
const reactDir = dirname(require.resolve("react/package.json"));
const reactDomDir = dirname(require.resolve("react-dom/package.json"));

export default defineConfig({
  test: {
    environment: "node",
  },
  resolve: {
    dedupe: ["react", "react-dom"],
    alias: {
      "@": fileURLToPath(new URL(".", import.meta.url)),
      react: reactDir,
      "react-dom": reactDomDir,
    },
  },
});
