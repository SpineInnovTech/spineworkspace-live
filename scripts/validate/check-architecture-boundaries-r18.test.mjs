import assert from "node:assert/strict";
import { test } from "node:test";

import { collectSpacedBrandViolationsForFile } from "../lib/architecture-r18-brand.mjs";

test("R18 accepts the founder-directed public marketing spelling", () => {
  for (const path of ["apps/marketing/lib/marketing-positioning.ts", "apps/marketing/components/site-header.tsx"]) {
    assert.deepEqual(collectSpacedBrandViolationsForFile(path, 'const productName = "Spine Workspace";'), []);
  }
});

test("R18 continues to enforce compact spelling outside marketing", () => {
  for (const path of ["apps/web/app/page.tsx", "apps/docs/app/page.tsx", "apps/activation/page.tsx", "apps/marketing-other/page.tsx"]) {
    assert.equal(collectSpacedBrandViolationsForFile(path, 'const productName = "Spine Workspace";').length, 1);
    assert.deepEqual(collectSpacedBrandViolationsForFile(path, 'const productName = "SpineWorkspace";'), []);
  }
});

test("R18 preserves the existing explanatory-prose exemptions", () => {
  assert.deepEqual(collectSpacedBrandViolationsForFile("apps/docs/README.md", '"Spine Workspace" is informal prose only.'), []);
});
