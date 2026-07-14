/**
 * Customer Zero bootstrap invariants.
 *
 * Run: node --import tsx --test src/lib/customer-zero/bootstrap.test.ts
 */

import { test } from "node:test";
import assert from "node:assert/strict";
import {
  CUSTOMER_ZERO,
  CUSTOMER_ZERO_CONNECTION_BINDINGS,
  DEFAULT_TENANT_IDENTITY_POLICY,
  type VerifiedPrincipal,
  type TenantConnectionBinding,
} from "./bootstrap.ts";

function principalFor(surface: keyof typeof CUSTOMER_ZERO.surfaces): VerifiedPrincipal {
  const cfg = CUSTOMER_ZERO.surfaces[surface];
  return {
    userId: cfg.id,
    roles: cfg.roles,
    tenantId: CUSTOMER_ZERO.tenantId,
    organizationId: CUSTOMER_ZERO.organizationId,
    surface:
      surface === "web" ? "integratewise-web" : surface === "api" ? "integratewise-api" : "iw-mcp",
    isAgent: surface === "mcp",
    agentId: surface === "mcp" ? cfg.id : undefined,
  };
}

test("verified Customer Zero principal resolves to iw-customer-zero tenant/org", () => {
  for (const surface of Object.keys(CUSTOMER_ZERO.surfaces) as Array<
    keyof typeof CUSTOMER_ZERO.surfaces
  >) {
    const p = principalFor(surface);
    assert.equal(p.tenantId, "iw-customer-zero");
    assert.equal(p.organizationId, "integratewise");
    assert.ok(p.roles.length > 0);
  }
});

test("Customer Zero inbound surfaces keep separate principals and Hermes is not Nirmal", () => {
  const human = principalFor("web");
  const agent = principalFor("mcp");

  assert.notEqual(human.userId, agent.userId);
  assert.equal(human.isAgent, false);
  assert.equal(agent.isAgent, true);
  assert.equal(agent.delegationRef, undefined);
});

test("default identity policy does not require Mfa and allows the Customer Zero domain", () => {
  assert.equal(DEFAULT_TENANT_IDENTITY_POLICY.requireMfa, false);
  assert.ok(DEFAULT_TENANT_IDENTITY_POLICY.allowedDomains.includes("integratewise.ai"));
});

test("connection bindings reference external authorization and never embed provider credentials", () => {
  for (const b of CUSTOMER_ZERO_CONNECTION_BINDINGS) {
    assert.ok((b.authorizationRef ?? "").length > 0, `missing authorizationRef: ${b.connectionId}`);
    assert.ok(!((b as any).apiKey ?? false), `unexpected apiKey on ${b.connectionId}`);
    assert.ok(!((b as any).accessToken ?? false), `unexpected accessToken on ${b.connectionId}`);
    assert.ok(!((b as any).refreshToken ?? false), `unexpected refreshToken on ${b.connectionId}`);
  }
});

test("discovered is not activated or routable", () => {
  const routable = new Set<TenantConnectionBinding["status"]>(["activated"]);
  const notRoutable: TenantConnectionBinding["status"][] = [
    "discovered",
    "connected",
    "wired",
    "degraded",
    "revoked",
  ];

  for (const status of notRoutable) {
    assert.equal(routable.has(status), false, `${status} must not be treated as routable`);
  }

  const discovered = CUSTOMER_ZERO_CONNECTION_BINDINGS.find((b) => b.status === "discovered");
  assert.ok(discovered, "expected proof bindings to start in discovered status");
  assert.equal(routable.has(discovered.status), false);
});
