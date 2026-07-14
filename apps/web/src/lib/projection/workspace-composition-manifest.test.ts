import assert from "node:assert/strict";
import test from "node:test";
import {
  compileWorkspaceComposition,
  isModuleActivated,
  materializeWorkspaceComposition,
  selectActivatedWorkspaceRoute,
} from "./workspace-composition-manifest.ts";
import { withConnectedEcosystemNavigation } from "../../components/l1/workspace/workspace-config.ts";

const projectionNavigation = [
  {
    label: "My work",
    items: [
      { id: "accounts", label: "Accounts", icon: "Building2", path: "/work/accounts" },
      { id: "unwired", label: "Unwired", icon: "Box", path: "/work/unwired" },
    ],
  },
];

const tenantProductNavigation = [
  {
    label: "Tenant product",
    items: [{ id: "pipeline", label: "Pipeline", icon: "Funnel", path: "/work/pipeline" }],
  },
];

const bootstrapNavigation = [
  {
    label: "Bootstrap",
    items: [{ id: "dashboard", label: "Dashboard", icon: "Home", path: "/work/dashboard" }],
  },
];

test("configuration compilation prefers the projected effective config", () => {
  const config = compileWorkspaceComposition({
    view: "WORK",
    projectedNavigation: projectionNavigation,
    tenantProductNavigation,
    bootstrapNavigation,
  });

  assert.equal(config.source, "projection");
  assert.deepEqual(
    config.bindings.map((binding) => binding.id),
    ["accounts", "unwired"]
  );
});

test("frontend materialization removes configured entries without a component binding", () => {
  const config = compileWorkspaceComposition({
    view: "WORK",
    projectedNavigation: projectionNavigation,
    tenantProductNavigation,
    bootstrapNavigation,
  });
  const manifest = materializeWorkspaceComposition(config, ["accounts"]);

  assert.equal(manifest.kind, "frontend-workspace-composition");
  assert.deepEqual(
    manifest.bindings.map((binding) => binding.id),
    ["accounts"]
  );
  assert.equal(isModuleActivated(manifest, "unwired"), false);
  assert.equal(isModuleActivated(manifest, "accounts", "/work/accounts"), true);
  assert.equal(isModuleActivated(manifest, "accounts", "/work/pipeline"), false);
});

test("routing selects only activated bindings and falls back inside the manifest", () => {
  const config = compileWorkspaceComposition({
    view: "WORK",
    projectedNavigation: projectionNavigation,
    tenantProductNavigation,
    bootstrapNavigation,
  });
  const manifest = materializeWorkspaceComposition(config, ["accounts"]);

  assert.equal(
    selectActivatedWorkspaceRoute(manifest, "/work/accounts?focus=acme"),
    "/work/accounts?focus=acme"
  );
  assert.equal(
    selectActivatedWorkspaceRoute(manifest, "/work/pipeline", "/work/dashboard"),
    "/work/accounts"
  );
});

test("tenant product is used only when projection has no configured navigation", () => {
  const config = compileWorkspaceComposition({
    view: "WORK",
    projectedNavigation: [],
    tenantProductNavigation,
    bootstrapNavigation,
  });

  assert.equal(config.source, "tenant-product");
  assert.equal(config.bindings[0]?.id, "pipeline");
});

test("the explicit ecosystem composition policy serves work and personal shells", () => {
  const work = withConnectedEcosystemNavigation([], "WORK");
  const personal = withConnectedEcosystemNavigation([], "PERSONAL");

  assert.equal(work[0]?.items[0]?.path, "/work/ecosystem");
  assert.equal(personal[0]?.items[0]?.path, "/personal/ecosystem");
});

test("the ecosystem policy replaces a stale semantic route with the canonical product route", () => {
  const navigation = withConnectedEcosystemNavigation(
    [
      {
        label: "Legacy",
        items: [
          {
            id: "ecosystem",
            label: "Integrations",
            icon: "Plug",
            path: "/work/integrations",
          },
        ],
      },
    ],
    "WORK"
  );

  assert.equal(navigation[0]?.items[0]?.label, "Connected ecosystem");
  assert.equal(navigation[0]?.items[0]?.path, "/work/ecosystem");
});
