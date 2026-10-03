import { describe, expect, it } from "vitest";

import {
  GOVERNED_WORKBENCH_CAPABILITY_IDS,
  canDispatchViaGovernedChain,
  deriveWorkspaceId,
} from "./workbench-governed-dispatch";

describe("workbench-governed-dispatch helpers", () => {
  it("derives workspace id from tenant slug", () => {
    expect(deriveWorkspaceId({ tenantId: "ten_acme", userId: "u", role: "member" })).toBe(
      "wsp_acme"
    );
    expect(deriveWorkspaceId({ tenantId: "tenant-a", userId: "u", role: "member" })).toBe(
      "wsp_tenant-a"
    );
  });

  it("enables governed dispatch only for Salesforce updates with bindings", () => {
    const govern = { fetch: async () => new Response() };
    const hermes = { fetch: async () => new Response() };
    expect(
      canDispatchViaGovernedChain(
        { GOVERN: govern, HERMES: hermes, SERVICE_SECRET: "sec" },
        "salesforce.account.update",
        "sec"
      )
    ).toBe(true);
    expect(
      canDispatchViaGovernedChain(
        { GOVERN: govern, HERMES: hermes, SERVICE_SECRET: "sec" },
        "slack.message.send",
        "sec"
      )
    ).toBe(false);
    expect(
      canDispatchViaGovernedChain({ GOVERN: govern, HERMES: hermes }, "salesforce.account.update", "")
    ).toBe(false);
  });
});
