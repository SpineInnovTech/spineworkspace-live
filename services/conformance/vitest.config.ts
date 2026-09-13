import { resolve } from "node:path";
import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: {
    alias: {
      // The security suite exercises the MCP connector's context boundary
      // (RCC-SEC-01 agent→capability / egress gates) directly.
      "services/mcp-connector/src/context-boundary": resolve(
        import.meta.dirname,
        "../mcp-connector/src/context-boundary.ts",
      ),
    },
  },
  test: {
    globals: true,
    include: ["src/**/*.test.ts"],
    testTimeout: 30_000,
  },
});
