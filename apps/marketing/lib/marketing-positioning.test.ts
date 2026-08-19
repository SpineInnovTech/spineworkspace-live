import test from "node:test";
import assert from "node:assert/strict";

import { MARKETING_POSITIONING } from "./marketing-positioning";
import { MARKETING_LANDING_HOSTS, PUBLIC_SOLUTIONS } from "./solution-taxonomy";

test("states one public Spine Workspace product and activation access path", () => {
  assert.equal(MARKETING_POSITIONING.productName, "Spine Workspace");
  assert.equal(MARKETING_POSITIONING.companyName, "IntegrateWise");
  assert.match(MARKETING_POSITIONING.category, /workspace/i);
  assert.match(MARKETING_POSITIONING.platformCategory, /Operational Continuity/i);
  assert.match(MARKETING_POSITIONING.summary, /governed/i);
  assert.deepEqual(MARKETING_POSITIONING.access, {
    href: "https://activation.spineworkspace.com",
    label: "Start Workspace Free",
  });
});

test("keeps public landing hosts separate from internal projections", () => {
  const publicPaths = new Set(PUBLIC_SOLUTIONS.map(({ href }) => href));
  assert.ok(MARKETING_LANDING_HOSTS.every(({ destination }) => publicPaths.has(destination)));
  for (const internalOnly of ["brandstore", "book-of-records", "orgmemory"]) {
    assert.ok(
      !MARKETING_LANDING_HOSTS.some(({ hostname }) => hostname.startsWith(`${internalOnly}.`))
    );
  }
});
