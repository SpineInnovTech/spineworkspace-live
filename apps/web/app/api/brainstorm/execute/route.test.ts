import { describe, expect, it } from "vitest";
import { POST } from "./route";

describe("brainstorm execute quarantine (G19)", () => {
  it("rejects direct operational execution", async () => {
    const response = await POST();
    expect(response.status).toBe(403);
    const body = await response.json();
    expect(body.error).toBe("BRAINSTORM_EXECUTE_QUARANTINED");
    expect(body.required_path).toMatch(/governance/i);
  });
});
