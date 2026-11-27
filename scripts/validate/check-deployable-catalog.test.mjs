import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import {
  MANIFEST,
  SCHEMA,
  CLASSES,
  LIFECYCLE_STATES,
  RELEASE_STATUSES,
  validateCatalog,
} from "./check-deployable-catalog.mjs";

test("schema exports approved class types and lifecycles", () => {
  assert.equal(CLASSES.size, 8);
  assert.ok(CLASSES.has("product-runtime"));
  assert.ok(CLASSES.has("domain-app"));
  assert.ok(CLASSES.has("platform-service"));
  assert.ok(CLASSES.has("operator-app"));
  assert.ok(CLASSES.has("public-site"));
  assert.ok(CLASSES.has("paired-frontend"));
  assert.ok(CLASSES.has("client-app"));
  assert.ok(CLASSES.has("tooling"));

  assert.ok(LIFECYCLE_STATES.has("active"));
  assert.ok(LIFECYCLE_STATES.has("gap"));
  assert.ok(LIFECYCLE_STATES.has("decision-pending"));
  assert.ok(LIFECYCLE_STATES.has("retire-candidate"));
  assert.ok(LIFECYCLE_STATES.has("live-unmanaged"));

  assert.ok(RELEASE_STATUSES.has("registered"));
  assert.ok(RELEASE_STATUSES.has("not-registered"));
  assert.ok(RELEASE_STATUSES.has("external"));
});

test("detects missing or invalid schema and required fields", () => {
  const invalid = { $schema: "invalid/schema", entries: [{ id: "bad" }] };
  const res = validateCatalog(invalid);
  assert.equal(res.valid, false);
  assert.ok(res.errors.some((e) => e.includes("$schema must be")));
  assert.ok(res.errors.some((e) => e.includes("missing valid 'source'")));
});

test("detects unclassified repository apps and services", () => {
  const minimal = {
    $schema: SCHEMA,
    entries: [
      {
        id: "web",
        source: "apps/web",
        class: "product-runtime",
        group: "Workbench",
        runtime: "web",
        release: "registered",
        hosts: ["app.spineworkspace.com"],
        lifecycle: "active",
      },
    ],
  };

  const res = validateCatalog(minimal, {
    apps: ["web", "unclassified-app"],
    services: ["unclassified-service"],
  });

  assert.equal(res.valid, false);
  assert.ok(res.errors.some((e) => e.includes("apps/unclassified-app")));
  assert.ok(res.errors.some((e) => e.includes("services/unclassified-service")));
});

test("detects registered targets missing from catalog", () => {
  const minimal = {
    $schema: SCHEMA,
    entries: [
      {
        id: "web",
        source: "apps/web",
        class: "product-runtime",
        group: "Workbench",
        runtime: "web",
        release: "registered",
        hosts: ["app.spineworkspace.com"],
        lifecycle: "active",
      },
    ],
  };

  const res = validateCatalog(minimal, {
    apps: ["web"],
    services: [],
    registeredTargets: ["missing-worker"],
  });

  assert.equal(res.valid, false);
  assert.ok(res.errors.some((e) => e.includes("missing-worker")));
});
