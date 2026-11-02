import { describe, expect, it } from "vitest";
import type { ConnectedEcosystemResponse } from "@spineworkspace/contracts";
import { projectConnectionCards } from "./connection-cards";

function response(overrides: Partial<ConnectedEcosystemResponse> = {}): ConnectedEcosystemResponse {
  return {
    version: "connected-ecosystem-evidence.v1",
    generatedAt: "2026-11-02T12:00:00.000Z",
    activation: { source: "bootstrap", configVersion: "1", routeCount: 0 },
    routes: [],
    integrations: [],
    activeWorkContext: { state: "none" },
    ...overrides,
  };
}

describe("projectConnectionCards", () => {
  it("reports host connection health without granting eligibility or revealing account keys", () => {
    const cards = projectConnectionCards(
      response({
        estate: {
          generatedAt: "2026-11-02T12:00:00.000Z",
          authoritySet: [],
          principals: ["principal-1"],
          bindingsByStatus: { verified: 1 },
          routesByStatus: {},
          providers: [
            {
              id: "slack",
              name: "Slack",
              declared: true,
              accounts: [
                {
                  fingerprint: "acct-secret-fingerprint",
                  displayName: "Acme Slack",
                  routes: [
                    {
                      routeId: "route-1",
                      host: "chatgpt",
                      accessSurface: "messages",
                      serverId: "server-1",
                      routeStatus: "reachable",
                      classification: "OBSERVED",
                      evidenceCount: 0,
                    },
                  ],
                },
              ],
            },
          ],
          bindings: [
            {
              id: "binding-should-not-leak",
              provider: "slack",
              principalId: "usr:unresolved",
              externalAccountId: "T123SECRET",
              authType: "oauth",
              credentialOwner: "chatgpt",
              status: "verified",
              hosts: ["chatgpt"],
              routeCount: 1,
            },
          ],
        },
      }),
    );

    expect(cards).toHaveLength(1);
    expect(cards[0]).toMatchObject({
      provider: "slack",
      ownership: "host",
      ownerDisplayName: "chatgpt",
      status: "Connected",
      writePermitted: false,
      nextAction: "none",
    });
    expect(JSON.stringify(cards)).not.toContain("T123SECRET");
    expect(JSON.stringify(cards)).not.toContain("binding-should-not-leak");
    expect(JSON.stringify(cards)).not.toContain("acct-secret-fingerprint");
  });

  it("projects tools Grok connected as Grok-owned workbench cards", () => {
    const cards = projectConnectionCards(
      response({
        estate: {
          generatedAt: "2026-11-02T12:00:00.000Z",
          authoritySet: [],
          principals: [],
          bindingsByStatus: { verified: 1 },
          routesByStatus: {},
          providers: [
            {
              id: "notion",
              name: "Notion",
              declared: true,
              accounts: [
                {
                  fingerprint: "hidden",
                  displayName: "Notion",
                  routes: [
                    {
                      routeId: "route-grok",
                      host: "grok",
                      accessSurface: "pages",
                      serverId: "server-grok",
                      routeStatus: "reachable",
                      classification: "OBSERVED",
                      evidenceCount: 1,
                    },
                  ],
                },
              ],
            },
          ],
          bindings: [
            {
              id: "binding-hidden",
              provider: "notion",
              principalId: "usr:unresolved",
              externalAccountId: "secret-account",
              authType: "oauth",
              credentialOwner: "grok",
              status: "verified",
              hosts: ["grok"],
              routeCount: 1,
            },
          ],
        },
      }),
    );

    expect(cards).toEqual([
      expect.objectContaining({
        provider: "notion",
        ownership: "host",
        ownerDisplayName: "grok",
        status: "Connected",
        reportedAccess: "pages",
        provenance: "host-report",
        writePermitted: false,
      }),
    ]);
    expect(JSON.stringify(cards)).not.toContain("secret-account");
  });

  it("keeps a seen route discovered-only until the owner reports a healthy binding", () => {
    const [card] = projectConnectionCards(
      response({
        estate: {
          generatedAt: "2026-11-02T12:00:00.000Z",
          authoritySet: [],
          principals: [],
          bindingsByStatus: {},
          routesByStatus: { reachable: 1 },
          providers: [
            {
              id: "notion",
              name: "Notion",
              declared: true,
              accounts: [
                {
                  fingerprint: null,
                  routes: [
                    {
                      routeId: "route-2",
                      host: "claude",
                      accessSurface: "pages",
                      serverId: "server-2",
                      routeStatus: "reachable",
                      classification: "OBSERVED",
                      evidenceCount: 2,
                    },
                  ],
                },
              ],
            },
          ],
          bindings: [],
        },
      }),
    );

    expect(card.status).toBe("Discovered");
    expect(card).not.toHaveProperty("eligibility");
    expect(card).not.toHaveProperty("recordsAvailable");
    expect(card.nextAction).toBe("link_host");
  });

  it.each([
    ["expired", "Limited"],
    ["revoked", "Revoked"],
    ["degraded", "Limited"],
    ["authorization_denied", "Needs authorization"],
  ])("does not mark a %s binding eligible", (status, customerStatus) => {
    const [card] = projectConnectionCards(
      response({
        estate: {
          generatedAt: "2026-11-02T12:00:00.000Z",
          authoritySet: [],
          principals: [],
          bindingsByStatus: { [status]: 1 },
          routesByStatus: {},
          providers: [],
          bindings: [
            {
              id: "binding-1",
              provider: "hubspot",
              principalId: "usr:unresolved",
              authType: "oauth",
              credentialOwner: "pipedream",
              status,
              hosts: [],
              routeCount: 0,
            },
          ],
        },
      }),
    );

    expect(card.status).toBe(customerStatus);
    expect(card).not.toHaveProperty("eligibility");
    expect(card.ownership).toBe("managed");
    expect(card.nextAction).toBe("activation_required");
    expect(card).not.toHaveProperty("connectionRef");
  });

  it("does not offer a native adapter as a customer connect action", () => {
    const [card] = projectConnectionCards(
      response({
        estate: {
          generatedAt: "2026-11-02T12:00:00.000Z",
          authoritySet: [],
          principals: [],
          bindingsByStatus: {},
          routesByStatus: {},
          providers: [],
          bindings: [
            {
              id: "native-1",
              provider: "iw",
              principalId: "usr:unresolved",
              authType: "native",
              credentialOwner: "spine",
              status: "verified",
              hosts: [],
              routeCount: 0,
            },
          ],
        },
      }),
    );

    expect(card.ownership).toBe("native");
    expect(card.nextAction).toBe("none");
  });

  it("does not turn verified route evidence into business record or permission claims", () => {
    const [card] = projectConnectionCards(
      response({
        estate: {
          generatedAt: "2026-11-02T12:00:00.000Z",
          authoritySet: [],
          principals: [],
          bindingsByStatus: { verified: 1 },
          routesByStatus: { verified: 1 },
          providers: [
            {
              id: "slack",
              name: "Slack",
              declared: true,
              accounts: [
                {
                  fingerprint: null,
                  routes: [
                    {
                      routeId: "route-3",
                      host: "chatgpt",
                      accessSurface: "messages",
                      serverId: "server-3",
                      routeStatus: "verified",
                      classification: "UNKNOWN_ACCOUNT",
                      evidenceCount: 4,
                    },
                  ],
                },
              ],
            },
          ],
          bindings: [
            {
              id: "binding-2",
              provider: "slack",
              principalId: "usr:unresolved",
              authType: "oauth",
              credentialOwner: "chatgpt",
              status: "verified",
              hosts: ["chatgpt"],
              routeCount: 1,
            },
          ],
        },
      }),
    );

    expect(card.status).toBe("Connected");
    expect(card).not.toHaveProperty("recordsAvailable");
    expect(card).not.toHaveProperty("eligibility");
    expect(card.writePermitted).toBe(false);
  });
  it("keeps unreported ownership unknown instead of claiming a managed provider", () => {
    const [card] = projectConnectionCards(response({
      integrations: [{ provider: "slack", activatedCapabilityIds: ["messages.read"], health: "active" }],
    }));
    expect(card).toMatchObject({ ownership: "unknown", ownerDisplayName: "Owner not reported", nextAction: "none" });
    expect(card).not.toHaveProperty("connectionRef");
  });
});
