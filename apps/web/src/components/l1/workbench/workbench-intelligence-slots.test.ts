import assert from "node:assert/strict";
import test from "node:test";
import {
  getWorkbenchIntelligenceSlots,
  moduleOwnsIntelligencePlacement,
} from "./workbench-intelligence-slots.ts";

const domainExpectations = {
  CUSTOMER_SUCCESS: "account.",
  SALES: "sales.",
  MARKETING: "campaign.",
  REVOPS: "revops.",
  PRODUCT_ENGINEERING: "product.",
  FINANCE: "finance.",
  SERVICE: "service.",
  PROCUREMENT: "procurement.",
  IT_ADMIN: "it.",
  STUDENT_TEACHER: "education.",
  BIZOPS: "bizops.",
  PERSONAL: "personal.",
} as const;

test("every shipped Workbench category receives a semantic, inline intelligence slot", () => {
  for (const [domain, prefix] of Object.entries(domainExpectations)) {
    const personal = domain === "PERSONAL";
    const slots = getWorkbenchIntelligenceSlots({
      route: personal ? "/personal/focus" : `/work/${domain.toLowerCase()}/overview`,
      viewId: "overview",
      domain,
    });

    assert.ok(slots.length > 0, `${domain} needs an intelligence placement`);
    assert.ok(
      slots.some((slot) => slot.startsWith(prefix)),
      `${domain} should use its own work vocabulary rather than a generic Twin surface`
    );
    assert.ok(
      slots.every((slot) => !slot.includes("chat") && !slot.includes("twin")),
      `${domain} must not route people to generic chat or Twin workbenches`
    );
  }
});

test("entity-local views own their placement and do not receive a duplicate shell strip", () => {
  assert.equal(
    moduleOwnsIntelligencePlacement({
      route: "/work/marketing/leads",
      viewId: "leads",
      domain: "MARKETING",
    }),
    true
  );
  assert.equal(
    moduleOwnsIntelligencePlacement({
      route: "/work/customer-success/accounts",
      viewId: "accounts",
      domain: "CUSTOMER_SUCCESS",
    }),
    true
  );
  assert.equal(
    moduleOwnsIntelligencePlacement({
      route: "/work/sales/pipeline",
      viewId: "pipeline",
      domain: "SALES",
    }),
    false
  );
});
