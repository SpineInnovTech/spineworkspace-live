import { describe, it, expect } from "vitest";

describe("task-management smoke tests", () => {
  it("exports handlers and capabilities", async () => {
    const { getHandler, listCapabilities } = await import("./handlers");
    const caps = listCapabilities();
    expect(caps).toContain("tasks.dlq");
    expect(getHandler("tasks.dlq")).toBeDefined();
  });
});
