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

  it("maps action ids through the shared registry", () => {
    expect(
      resolveTemplateActionCapability(
        { id: "escalate", name: "Escalate", description: "", icon: "", trigger: "button" },
        "escalate-risk"
      )
    ).toBe("salesforce.account.update");
  });

  it("returns null when no governed mapping exists", () => {
    expect(
      resolveTemplateActionCapability(
        { id: "noop", name: "Noop", description: "", icon: "", trigger: "button" },
        "record-payment"
      )
    ).toBeNull();
  });
});
