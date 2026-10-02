import { describe, expect, it } from "vitest";
import { resolveTemplateActionCapability } from "./action-dispatch";

describe("resolveTemplateActionCapability", () => {
  it("maps connector aliases to workbench capability ids", () => {
    expect(
      resolveTemplateActionCapability(
        { id: "send-proposal", name: "Send Proposal", description: "", icon: "", trigger: "button", connector: "email" },
        "send-proposal"
      )
    ).toBe("gmail.message.send");
  });

  it("returns null when no governed mapping exists", () => {
    expect(
      resolveTemplateActionCapability(
        { id: "noop", name: "Noop", description: "", icon: "", trigger: "button" },
        "noop"
      )
    ).toBeNull();
  });
});
