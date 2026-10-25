#!/usr/bin/env node
/** Read existing catalog and explicit renderer authorities. This never registers or enables a feature. */
import fs from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";
import { createRequire } from "node:module";
import { execFileSync } from "node:child_process";
const require = createRequire(import.meta.url);
const ts = require("typescript");
const root = path.resolve(import.meta.dirname, "..");
const read = (file) => fs.readFileSync(path.join(root, file), "utf8");
const identifier = (node) =>
  ts.isIdentifier(node) || ts.isStringLiteral(node) || ts.isNumericLiteral(node)
    ? node.text
    : node.getText();
function declaration(file, name) {
  const source = ts.createSourceFile(
    file,
    read(file),
    ts.ScriptTarget.Latest,
    true,
    file.endsWith(".tsx") ? ts.ScriptKind.TSX : ts.ScriptKind.TS
  );
  let result;
  const visit = (node) => {
    if (ts.isVariableDeclaration(node) && identifier(node.name) === name) result = node.initializer;
    ts.forEachChild(node, visit);
  };
  visit(source);
  if (!result) throw new Error(`Missing existing authority ${file}:${name}`);
  return result;
}
function literal(node) {
  if (ts.isStringLiteral(node) || ts.isNumericLiteral(node)) return node.text;
  if (node.kind === ts.SyntaxKind.NullKeyword) return null;
  if (ts.isArrayLiteralExpression(node)) return node.elements.map(literal);
  if (ts.isObjectLiteralExpression(node))
    return Object.fromEntries(
      node.properties
        .filter(ts.isPropertyAssignment)
        .map((item) => [identifier(item.name), literal(item.initializer)])
    );
  return node.getText();
}
function bindings(file, name) {
  return Object.fromEntries(
    declaration(file, name).properties.map((domain) => [
      identifier(domain.name),
      Object.fromEntries(
        domain.initializer.properties.map((view) => {
          const text = view.initializer.getText();
          return [
            identifier(view.name),
            {
              module: text.match(/import\("([^"]+)"\)/)?.[1],
              export: text.match(/,\s*"([^"]+)"\s*\)$/)?.[1] ?? text.match(/m\["([^"]+)"\]/)?.[1],
            },
          ];
        })
      ),
    ])
  );
}
const registryFile = "apps/web/components/l1/domain-view-runtime-registry.tsx";
const loaderFile = "apps/web/components/domain-views/domain-view-ssot-loaders.generated.tsx";
const runtime = bindings(registryFile, "runtimeDomainViewMap");
const loaders = bindings(loaderFile, "SSOT_DOMAIN_VIEW_LOADERS");
const index = "apps/web/components/l1/domain-view-runtime-index.ts";
const aliases = literal(declaration(index, "VIEW_ALIASES"));
const projections = literal(declaration(index, "PROJECTION_TO_DOMAIN"));
const domainAliases = literal(declaration(index, "DOMAIN_ID_ALIASES"));
const domains = literal(
  declaration("packages/workbench-config/src/product-routes.ts", "BUSINESS_DOMAINS")
);
const rows = literal(
  declaration("packages/workbench-config/src/workbook-view-catalog.ts", "ROWS")
).filter((row) => row[0].startsWith("L1-"));
const sourceCommit = execFileSync("git", ["rev-parse", "HEAD"], {
  cwd: root,
  encoding: "utf8",
}).trim();
function resolve(projection, view) {
  const candidates = [projection, domainAliases[projection], projections[projection]].filter(
    (value, i, all) => value && all.indexOf(value) === i
  );
  for (const domain of candidates) {
    if (runtime[domain]?.[view])
      return { ...runtime[domain][view], domain, resolution: "exact-runtime", from: registryFile };
    if (loaders[domain]?.[view])
      return { ...loaders[domain][view], domain, resolution: "exact-export", from: loaderFile };
  }
  for (const domain of candidates) {
    const alias = aliases[domain]?.[view];
    if (alias && (runtime[domain]?.[alias] || loaders[domain]?.[alias]))
      return {
        ...(runtime[domain]?.[alias] ?? loaders[domain]?.[alias]),
        domain,
        alias,
        resolution: "compatibility-normalization",
        from: runtime[domain]?.[alias] ? registryFile : loaderFile,
      };
  }
  return null;
}
function actualFile(module, from) {
  if (!module) return null;
  const base = module.startsWith("@/")
    ? `apps/web/${module.slice(2)}`
    : path.join(path.dirname(from), module);
  return (
    [base + ".tsx", base + ".ts", base + "/index.tsx"].find((file) =>
      fs.existsSync(path.join(root, file))
    ) ?? null
  );
}
function canonicalFile(file, seen = new Set()) {
  if (!file || seen.has(file)) return file;
  seen.add(file);
  const source = read(file);
  const module = source.match(/export\s+(?:\*|\{[^}]*\})\s+from\s+["']([^"']+)["']/)?.[1];
  return module && source.split("\n").length < 12
    ? canonicalFile(actualFile(module, file), seen)
    : file;
}
const recovered = new Set([
  "account-success/dashboard.tsx",
  "account-success/views/cs-today-view.tsx",
  "salesops/dashboard.tsx",
  "finance/dashboard.tsx",
  "bizops/views/cockpit-view.tsx",
]);
const views = rows.map((row) => {
  const [sourceId, domainId, label, slug, order, state] = row;
  const domain = domains.find((item) => item.id === domainId);
  const shared = state === "shared";
  const resolved = shared ? null : resolve(domain.projectionId, slug);
  const file = shared
    ? "apps/web/components/projections/my-work-canvas.tsx"
    : canonicalFile(actualFile(resolved?.module, resolved?.from));
  const code = file ? read(file) : "";
  const relative = file?.replace("apps/web/components/domain-views/", "");
  const editing = /EditableDomainView|Workbench\s*\/>/.test(code);
  const existingModes = file ? ["workbench", ...(editing ? ["table"] : [])] : [];
  return {
    sourceId,
    domainId,
    label,
    order: Number(order),
    shared,
    owner: {
      application: "apps/web",
      composition: "ProjectionRouteRuntime > WorkRegionSlots",
      feature: shared ? "Shared My Work" : `Domain: ${domainId}`,
      implementation: file,
    },
    routeIntent: shared ? "/work" : `/work/domains/${domain.slug}/${slug}`,
    renderer: file
      ? {
          export: shared ? "MyWorkCanvas" : resolved.export,
          path: file,
          resolution: shared ? "shared" : resolved.resolution,
          normalizedView: resolved?.alias ?? slug,
        }
      : null,
    source: file
      ? {
          commit: recovered.has(relative) ? "2d99d9858" : sourceCommit,
          recovery: recovered.has(relative)
            ? "existing donor layout with current authorized adapters"
            : "surviving current implementation",
          contentSha256: createHash("sha256").update(code).digest("hex"),
        }
      : null,
    dataAdapter: file
      ? {
          input: "AuthorizedProjectionPayload through current ProjectionDataProvider",
          reader: editing
            ? "EditableDomainView (selected view from provider)"
            : /useWorkspaceEntities|useHydrateProjection|useProjectionPayload/.test(code)
              ? "existing authorized projection hooks"
              : "existing domain hook / provider-backed feature renderer",
          unavailableData: "empty/unknown/denied remain distinct; no production fixtures",
        }
      : null,
    authorization: {
      read: "Gateway membership, view policy and requested personal/team/organization scope through loadProjectionRoute",
      write: "existing granted capability plan, approval, dispatch and source reconciliation only",
      registrationGrantsAccess: false,
    },
    modes: {
      existingViewRenderers: existingModes,
      sharedCandidates: ["table", "canvas", "documents", "graph", "analytics", "automations", "twin"],
      activation:
        "Only the shared mode controller may expose a candidate after feature/data/service/grant checks; this matrix enables nothing.",
    },
    status: shared
      ? "shared-existing-runtime"
      : file
        ? "renderer-bound-runtime-unverified"
        : "unavailable-no-existing-renderer",
    limitation: file
      ? "Registration and source inspection are not end-to-end runtime proof."
      : "Catalog-only: no exact or compatible existing renderer; do not substitute an unrelated dashboard.",
  };
});
const native = views.filter((view) => !view.shared),
  shared = views.filter((view) => view.shared);
if (native.length !== 151 || shared.length !== 13)
  throw new Error(
    `Unexpected source catalog size: ${native.length} native / ${shared.length} shared`
  );
const report = {
  schemaVersion: "workbench-view-reconciliation.v1",
  sourceCatalog: "packages/workbench-config/src/workbook-view-catalog.ts",
  generatedFromCommit: sourceCommit,
  activation: "none; source reconciliation only",
  totals: {
    native: native.length,
    shared: shared.length,
    rendererBound: native.filter((view) => view.renderer).length,
    unavailable: native.filter((view) => !view.renderer).length,
  },
  domainExceptions: [
    {
      domainId: "product",
      nativeViews: 0,
      state:
        "Workbook records engineering fallback; preserve explicit Product context, do not invent proposed native views or silently present Engineering as Product.",
    },
    {
      domainId: "platform",
      nativeViews: 0,
      state:
        "Shared Platform/Admin capabilities, not a native Work projection; tenant admin and estate operator privileges remain distinct.",
    },
  ],
  views,
};
const output = JSON.stringify(report, null, 2) + "\n";
if (process.argv.includes("--write"))
  fs.writeFileSync(
    path.join(root, "docs/evidence/2026-10-24/workbench-view-reconciliation.json"),
    output
  );
else process.stdout.write(output);
console.error(
  JSON.stringify({
    ...report.totals,
    missing: native
      .filter((view) => !view.renderer)
      .map(
        (view) =>
          `${view.domainId}/${view.renderer?.normalizedView ?? view.routeIntent.split("/").at(-1)}`
      ),
  })
);
