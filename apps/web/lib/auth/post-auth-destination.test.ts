import { describe, expect, it } from "vitest";
import { safeReturnTo } from "@/lib/auth/post-auth-destination";

describe("safeReturnTo", () => {
  it("rejects off-site paths", () => {
    expect(safeReturnTo("//evil.example")).toBe("/workspace");
    expect(safeReturnTo("https://evil.example")).toBe("/workspace");
  });

  it("allows in-app paths", () => {
    expect(safeReturnTo("/workspace/my-work")).toBe("/workspace/my-work");
  });
});
