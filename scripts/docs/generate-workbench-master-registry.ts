/**
 * Workbench Master Registry generator.
 *
 * Builds the code-derived part of docs/canonical/43-WORKBENCH-MASTER-REGISTRY.md:
 *   docs/canonical/registry/workbench-master-registry.generated.json
 *   docs/canonical/registry/workbench-master-registry.generated.md
 *
 * Sources (read-only):
 *   packages/workbench-config/src/index.ts            domain shell IA, shared shell nav, roles
 *   packages/workbench-config/src/projection-registry  projection manifests (views, actions, agents)
 *   apps/web/components/l1/domain-view-runtime-registry.tsx  dedicated L1 components (text-parsed)
 *   apps/web/components/l1/domain-view-runtime-index.ts      domain/view aliases (text-parsed)
 *   apps/web/app, apps/platform/app                     route files (existence only)
 *
 * The generator classifies registration and wiring only. It never claims runtime
 * data binding: that column is always "Not Assessed" unless evidence is attached by hand
 * in 43. Run:  pnpm exec tsx scripts/docs/generate-workbench-master-registry.ts
 */

import { execSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import * as wc from "../../packages/workbench-config/src/index";
import * as preg from "../../packages/workbench-config/src/projection-registry/registry";

const ROOT = resolve(__dirname, "../..");
const OUT_DIR = join(ROOT, "docs/canonical/registry");

// ── Proposed business-domain taxonomy (decision D-01 in DECISION-AND-SUPERSESSION-REGISTER.md)
// Approved business domains → implementation shell ids. A shell id may serve more than one
// business domain; a business domain with no shell id is a recorded gap, not an omission.
const BUSINESS_DOMAINS: { id: string; label: string; shells: string[]; note: string }[] = [
  {
    id: "executive-strategy",
    label: "Executive & Strategy",
    shells: ["founderops"],
    note: "founderops is labelled 'Founder & Business Ops'.",
  },
  { id: "sales-pipeline", label: "Sales & Pipeline", shells: ["sales"], note: "" },
  { id: "revenue-operations", label: "Revenue Operations", shells: ["revops"], note: "" },
  {
    id: "customer-success",
    label: "Customer Success",
    shells: ["account-success", "technical-account-success"],
    note: "Account Success and Technical Account Success are the first-priority specialized workflows.",
  },
  { id: "customer-support", label: "Customer Support", shells: ["support"], note: "" },
  {
    id: "marketing-demand",
    label: "Marketing & Demand Generation",
    shells: ["marketing", "content"],
    note: "content is a marketing sub-domain shell.",
  },
  { id: "finance-billing", label: "Finance & Billing", shells: ["finance"], note: "" },
  {
    id: "operations-process",
    label: "Operations & Process",
    shells: ["service", "founderops"],
    note: "No dedicated shell id. service = professional-services delivery; business-operations views live in founderops. Gap G-47.",
  },
  {
    id: "product-adoption",
    label: "Product & Adoption",
    shells: ["productengineering"],
    note: "Shares the productengineering shell with Engineering & Delivery. Gap G-47.",
  },
  {
    id: "engineering-delivery",
    label: "Engineering & Delivery",
    shells: ["productengineering"],
    note: "Shares the productengineering shell with Product & Adoption. Gap G-47.",
  },
  { id: "people-talent", label: "People & Talent", shells: ["humanresources"], note: "" },
  { id: "legal-compliance", label: "Legal & Compliance", shells: ["legal"], note: "" },
  {
    id: "platform-administration",
    label: "Platform & Administration",
    shells: [],
    note: "Not a Work-domain shell by design: served by the shared Platform/Administration nav and apps/platform (Platform Console).",
  },
];

// Role key → shell id, from roles.ts `spineProjection` and domain-workbenches.ts `roleKey`.
const ROLE_PROJECTION_ALIASES: Record<string, string> = {
  cs: "account-success",
  bizops: "founderops",
  hr: "humanresources",
  pm: "service",
  tech: "productengineering",
  founder: "founderops",
};

function sh(cmd: string): string {
  try {
    return execSync(cmd, { cwd: ROOT, encoding: "utf8" }).trim();
  } catch {
    return "unknown";
  }
}

function objectLiteral(source: string, exportName: string): Record<string, unknown> {
  const start = source.indexOf(`export const ${exportName}`);
  if (start < 0) return {};
  const open = source.indexOf("{", source.indexOf("=", start));
  let depth = 0;
  for (let i = open; i < source.length; i += 1) {
    if (source[i] === "{") depth += 1;
    if (source[i] === "}") depth -= 1;
    if (depth === 0) {
      // eslint-disable-next-line no-new-func
      return new Function(`return (${source.slice(open, i + 1)});`)() as Record<string, unknown>;
    }
  }
  return {};
}

/** domain key → { viewKey → component export name } from the runtime registry (text parse). */
function parseRuntimeComponents(source: string): Record<string, Record<string, string>> {
  const out: Record<string, Record<string, string>> = {};
  const body = source.slice(source.indexOf("export const runtimeDomainViewMap"));
  let domain = "";
  const lines = body.split("\n");
  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i];
    const d = /^ {2}"?([a-z0-9-]+)"?: \{\s*$/.exec(line);
    if (d) {
      domain = d[1];
      out[domain] = {};
      continue;
    }
    const v = /^ {4}"?([a-z0-9/-]+)"?: load\(/.exec(line);
    if (v && domain) {
      const chunk = lines.slice(i, i + 4).join(" ");
      const name = /,\s*"([A-Za-z0-9_]+)"\s*\)/.exec(chunk);
      out[domain][v[1]] = name ? name[1] : "component";
    }
    if (/^};/.test(line)) break;
  }
  return out;
}

const W = { ...(wc as Record<string, unknown>), ...(preg as Record<string, unknown>) } as Record<
  string,
  any
>;
const menus = W.DOMAIN_SHELL_WORK_MENUS as Record<string, any>;
const shellIds = W.CANONICAL_DOMAIN_SHELL_IDS as string[];
const registry = W.PROJECTION_REGISTRY as Record<string, any>;

const indexSrc = readFileSync(
  join(ROOT, "apps/web/components/l1/domain-view-runtime-index.ts"),
  "utf8"
);
const runtimeSrc = readFileSync(
  join(ROOT, "apps/web/components/l1/domain-view-runtime-registry.tsx"),
  "utf8"
);
const projectionToDomain = objectLiteral(indexSrc, "PROJECTION_TO_DOMAIN") as Record<
  string,
  string
>;
const domainAliases = objectLiteral(indexSrc, "DOMAIN_ID_ALIASES") as Record<string, string>;
const viewAliases = objectLiteral(indexSrc, "VIEW_ALIASES") as Record<
  string,
  Record<string, string>
>;
const runtime = parseRuntimeComponents(runtimeSrc);

function runtimeComponent(shellId: string, viewId: string): string | null {
  const domains = [shellId, domainAliases[shellId], projectionToDomain[shellId]].filter(
    (v, i, a): v is string => Boolean(v) && a.indexOf(v) === i
  );
  for (const d of domains) {
    const candidates = [viewId, viewAliases[d]?.[viewId]].filter(Boolean) as string[];
    for (const c of candidates) {
      if (runtime[d]?.[c]) return `${d}/${c} → ${runtime[d][c]}`;
    }
  }
  return null;
}

function manifestView(shellId: string, viewId: string): any | null {
  const m = registry[shellId];
  if (!m) return null;
  return (m.views as any[]).find((v) => v.id === viewId || v.path === viewId) ?? null;
}

const roles = Object.values(W).filter(
  (v: any) => v && typeof v === "object" && "spineProjection" in v && "modules" in v
) as any[];
const rolesByShell: Record<string, string[]> = {};
for (const r of roles) {
  const shell = ROLE_PROJECTION_ALIASES[r.spineProjection] ?? r.spineProjection;
  (rolesByShell[shell] ??= []).push(r.id);
}

type Row = Record<string, string>;
const domainRows: Row[] = [];
for (const shellId of shellIds) {
  const menu = menus[shellId];
  const business = BUSINESS_DOMAINS.filter((b) => b.shells.includes(shellId))
    .map((b) => b.label)
    .join("; ");
  const manifest = registry[shellId];
  const tiers: [string, any[]][] = [
    ["My Work", menu.myWork],
    ["My Team", menu.myTeam],
    ["My Organization", menu.myOrganization],
  ];
  for (const [tier, views] of tiers) {
    for (const v of views) {
      const mv = manifestView(shellId, v.id);
      const comp = runtimeComponent(shellId, v.id);
      const actions = (mv?.actions ?? []) as any[];
      const caps = [
        ...new Set(((mv?.canvas ?? []) as any[]).flatMap((b) => b.capabilityIds ?? [])),
      ];
      const component = comp
        ? "Dedicated L1"
        : mv
          ? "Generic projection view"
          : "Blank-first shell surface";
      const wiring = mv && comp ? "Partial" : mv || comp ? "Partial" : "Disconnected";
      domainRows.push({
        businessDomain: business || "—",
        shellId,
        tier,
        viewId: v.id,
        label: v.label,
        route:
          tier === "My Work"
            ? `/workspace/work/${shellId}/${v.id}`
            : tier === "My Team"
              ? `/workspace/work/${shellId}/team/${v.id}`
              : `/workspace/work/${shellId}/organization/${v.id}`,
        component: comp ? `${component} (${comp})` : component,
        projectionKind: mv?.kind ?? "—",
        dataContract: mv?.entity ?? "—",
        actions: actions.map((a) => (a.requiresApproval ? `${a.id}*` : a.id)).join(", ") || "—",
        capabilities:
          caps.join(", ") || (manifest?.capabilityRefs ?? []).slice(0, 3).join(", ") || "—",
        roles: (rolesByShell[shellId] ?? []).join(", ") || "— (no role maps to this shell)",
        twinContext: [menu.twin.coordinator, ...menu.twin.agents].join("; "),
        iaRegistration: "Verified",
        componentWiring: wiring,
        runtimeData: "Not Assessed",
      });
    }
  }
  for (const c of menu.domainCanvases) {
    domainRows.push({
      businessDomain: business || "—",
      shellId,
      tier: "Domain Canvas",
      viewId: c
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/-$/, ""),
      label: c,
      route: `/workspace/work/${shellId}/…?mode=canvas`,
      component: "Canvas mode (shared)",
      projectionKind: "canvas",
      dataContract: "—",
      actions: "—",
      capabilities: "—",
      roles: (rolesByShell[shellId] ?? []).join(", ") || "—",
      twinContext: menu.twin.coordinator,
      iaRegistration: "Verified",
      componentWiring: "Disconnected",
      runtimeData: "Not Assessed",
    });
  }
}

// Shared Human Workbench shell
const sharedRoutes = W.SHARED_SHELL_ROUTES as Record<string, string>;
const webApp = join(ROOT, "apps/web/app");
const routeExists = (p: string) => existsSync(join(webApp, p, "page.tsx"));
const sharedRows: Row[] = [];
for (const [group, items] of Object.entries(W.SHARED_SHELL_NAV as Record<string, string[]>)) {
  for (const label of items) {
    const slug = label
      .toLowerCase()
      .replace(/&/g, "and")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/-$/, "");
    let route = "";
    if (group === "home") route = "workspace/home";
    else if (group === "recents")
      route = `workspace/${({ "my-queue": "queue" } as Record<string, string>)[slug] ?? slug}`;
    else if (group === "communications")
      route = `workspace/communications/${({ "activity-feed": "activity", "documents-shared": "documents" } as Record<string, string>)[slug] ?? slug}`;
    else if (group === "personal")
      route = `workspace/personal/${({ "knowledge-base": "knowledge", "brainstorming-sessions": "brainstorming" } as Record<string, string>)[slug] ?? slug}`;
    else if (group === "twin") route = "workspace/twin";
    else if (group === "profile") route = "workspace/profile";
    else if (group === "settings") route = "workspace/settings";
    else if (group === "platform") route = "workspace/platform";
    else if (group === "administration") route = "admin";
    sharedRows.push({
      group,
      label,
      route: `/${route}`,
      routeFile: routeExists(route) ? "Verified" : "Missing",
    });
  }
}

const roleRows: Row[] = roles.map((r) => {
  const shell = ROLE_PROJECTION_ALIASES[r.spineProjection] ?? r.spineProjection;
  return {
    role: r.id,
    label: r.label,
    spineProjection: r.spineProjection,
    shell: shellIds.includes(shell) ? shell : `${shell} (not a canonical shell id)`,
    mapping: !shellIds.includes(shell)
      ? "Non-domain projection"
      : r.spineProjection === shell
        ? "Direct"
        : "Alias (Disconnected key)",
    modules: (r.modules as string[]).length.toString(),
    mcp: (r.mcpCapabilities as string[]).join(" "),
    defaultRole: r.defaultRole,
  };
});

const meta = {
  generatedAt: new Date().toISOString(),
  sourceCommit: sh("git rev-parse HEAD"),
  sourceBranch: sh("git rev-parse --abbrev-ref HEAD"),
  domainShellIaVersion: W.DOMAIN_SHELL_IA_VERSION,
  statusRules: {
    iaRegistration:
      "Verified = present in DOMAIN_SHELL_WORK_MENUS (asserted by domain-shell-ia.test.ts).",
    componentWiring:
      "Partial = a projection-registry view manifest and/or a dedicated L1 component exists; data binding unproven. Disconnected = registered route renders the blank-first shell with neither.",
    runtimeData: "Not Assessed = no runtime evidence collected by this generator.",
  },
};

const counts = {
  shellDomains: shellIds.length,
  domainViewRows: domainRows.length,
  byTier: domainRows.reduce<Record<string, number>>(
    (a, r) => ((a[r.tier] = (a[r.tier] ?? 0) + 1), a),
    {}
  ),
  byWiring: domainRows.reduce<Record<string, number>>(
    (a, r) => ((a[r.componentWiring] = (a[r.componentWiring] ?? 0) + 1), a),
    {}
  ),
  sharedShellItems: sharedRows.length,
  sharedRouteMissing: sharedRows.filter((r) => r.routeFile === "Missing").length,
  roles: roleRows.length,
  twinFacets: (W.MY_TWIN_FACETS_V2 as string[]).length,
  workbenchModes: (W.WORKBENCH_MODES_V2 as string[]).length,
  sharedCanvasBlueprints: (W.SHARED_BLANK_CANVAS_BLUEPRINTS as string[]).length,
};

mkdirSync(OUT_DIR, { recursive: true });
writeFileSync(
  join(OUT_DIR, "workbench-master-registry.generated.json"),
  `${JSON.stringify(
    {
      meta,
      counts,
      businessDomains: BUSINESS_DOMAINS,
      workbenchModes: W.WORKBENCH_MODES_V2,
      sharedCanvasBlueprints: W.SHARED_BLANK_CANVAS_BLUEPRINTS,
      twinFacets: W.MY_TWIN_FACETS_V2,
      sharedShell: sharedRows,
      sharedRoutes,
      roles: roleRows,
      domainViews: domainRows,
    },
    null,
    2
  )}\n`
);

const esc = (s: string) => String(s).replace(/\|/g, "\\|");
const table = (rows: Row[], cols: [string, string][]) =>
  [
    `| ${cols.map((c) => c[1]).join(" | ")} |`,
    `| ${cols.map(() => "---").join(" | ")} |`,
    ...rows.map((r) => `| ${cols.map((c) => esc(r[c[0]] ?? "")).join(" | ")} |`),
  ].join("\n");

const md: string[] = [];
md.push("# Workbench Master Registry — generated appendix");
md.push("");
md.push(
  `**Class:** Alignment (generated). **Do not edit by hand.** Regenerate with \`pnpm exec tsx scripts/docs/generate-workbench-master-registry.ts\`.`
);
md.push("");
md.push(
  `**Describes commit:** \`${meta.sourceCommit}\` (${meta.sourceBranch}) · **Generated:** ${meta.generatedAt.slice(0, 10)} · **Shell IA:** \`${meta.domainShellIaVersion}\``
);
md.push("");
md.push(
  "Governing document: [`../43-WORKBENCH-MASTER-REGISTRY.md`](../43-WORKBENCH-MASTER-REGISTRY.md)."
);
md.push("");
md.push("## Status rules");
md.push("");
for (const [k, v] of Object.entries(meta.statusRules)) md.push(`- **${k}:** ${v}`);
md.push("");
md.push("## Counts");
md.push("");
md.push("```json");
md.push(JSON.stringify(counts, null, 2));
md.push("```");
md.push("");
md.push("## Business-domain taxonomy (proposed — D-01)");
md.push("");
md.push(
  table(
    BUSINESS_DOMAINS.map((b) => ({
      label: b.label,
      shells: b.shells.join(", ") || "—",
      note: b.note,
    })),
    [
      ["label", "Business domain"],
      ["shells", "Shell id(s)"],
      ["note", "Note"],
    ]
  )
);
md.push("");
md.push("## Roles (roles.ts)");
md.push("");
md.push(
  table(roleRows, [
    ["role", "Role"],
    ["label", "Label"],
    ["spineProjection", "spineProjection"],
    ["shell", "Resolved shell"],
    ["mapping", "Mapping"],
    ["modules", "Modules"],
    ["defaultRole", "Default grant"],
  ])
);
md.push("");
md.push("## Shared Human Workbench shell (SHARED_SHELL_NAV)");
md.push("");
md.push(
  table(sharedRows, [
    ["group", "Group"],
    ["label", "Item"],
    ["route", "Route"],
    ["routeFile", "Route file"],
  ])
);
md.push("");
md.push("## Domain views");
md.push("");
md.push("`*` after an action id = `requiresApproval: true` in the projection manifest.");
for (const shellId of shellIds) {
  const rows = domainRows.filter((r) => r.shellId === shellId);
  md.push("");
  md.push(`### ${shellId} — ${rows[0]?.businessDomain ?? ""}`);
  md.push("");
  md.push(`Roles: ${rows[0]?.roles}. Twin context: ${rows[0]?.twinContext}.`);
  md.push("");
  md.push(
    table(rows, [
      ["tier", "Tier"],
      ["viewId", "View"],
      ["label", "Label"],
      ["component", "Component"],
      ["projectionKind", "Kind"],
      ["dataContract", "Data contract"],
      ["actions", "Actions"],
      ["capabilities", "Capabilities"],
      ["componentWiring", "Wiring"],
      ["runtimeData", "Runtime"],
    ])
  );
}
md.push("");
writeFileSync(join(OUT_DIR, "workbench-master-registry.generated.md"), md.join("\n"));

console.log(JSON.stringify(counts));
