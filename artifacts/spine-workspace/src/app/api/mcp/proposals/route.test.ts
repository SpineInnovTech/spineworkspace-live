import { describe, expect, it } from "vitest";

import { GET, PATCH, POST } from "./route";

describe("legacy workspace MCP proposal boundary", () => {
  for (const [method, invoke] of Object.entries({ GET, POST, PATCH })) {
    it(`${method} cannot create or report in-memory governed state`, async () => {
      const response = await invoke();
      const body = await response.json();

      expect(response.status).toBe(503);
      expect(body).toEqual({
        error: "governed_proposal_runtime_unavailable",
        state: "unavailable",
        owner: "mcp.spineworkspace.com",
      });
    });
  }
});
