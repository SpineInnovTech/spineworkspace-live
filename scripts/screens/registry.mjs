#!/usr/bin/env node
/**
 * Spine Workspace — Master Screen Registry.
 *
 * Loads config/screens/*.yaml, gives every screen one stable ID, checks every reference against the repository
 * (UX Pilot freeze frames, PL page contracts, page files that exist), derives readiness from that evidence and
 * writes docs/frontend/screen-registry.md.
 *
 * Readiness is evidence, never a declaration: design (a frozen UX Pilot frame), route (a page file exists, and in
 * which app), contract (a PL contract is attached). Binding, authenticated test and deployment stay
 * "pending-verification" until a check can prove them.
 *
 *   node scripts/screens/registry.mjs           validate and confirm the report is current (CI)
 *   node scripts/screens/registry.mjs --write   validate and rewrite the report
 *   node scripts/screens/registry.mjs --json    print the registry as JSON
 */
import { existsSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { parse } from "yaml";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
const APP_FILES = ["mkt", "auth", "plt", "fab", "ai", "adm", "doc", "wb"];
export const REPORT_PATH = "docs/frontend/screen-registry.md";
const PENDING = "pending-verification";

export function slug(name) {
  return String(name)
    .normalize("NFKD")
    .replace(/&/g, " and ")
    .replace(/[^A-Za-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .toUpperCase();
}

function readYaml(root, rel) {
  return parse(readFileSync(path.join(root, rel), "utf8"));
}

/** Frame codes in the exported freeze index (docs/design/master-design-freeze/README.md). */
function freezeCodes(root) {
  const text = readFileSync(path.join(root, "docs/design/master-design-freeze/README.md"), "utf8");
  return new Set([...text.matchAll(/^\| ([A-Z]{2,4}-[A-Z]{2,4}-\d{3}) \|/gm)].map((m) => m[1]));
}

function contractIds(root) {
  const raw = JSON.parse(readFileSync(path.join(root, "docs/build-prompts/platform-page-manifest.json"), "utf8"));
  const pages = Array.isArray(raw) ? raw : raw.pages ?? Object.values(raw);
  return new Set(pages.map((p) => p.id));
}

/** Page routes an app serves, with dynamic segments kept in their file-system form ("/x/[id]"). */
export function appRoutes(root, appDir) {
  const base = ["src/app", "app"].map((d) => path.join(root, appDir, d)).find((d) => existsSync(d));
  const routes = new Set();
  if (!base) return routes;
  const walk = (dir, segments) => {
    for (const name of readdirSync(dir)) {
      const full = path.join(dir, name);
      if (statSync(full).isDirectory()) {
        if (segments.length === 0 && name === "api") continue;
        if (name === "node_modules") continue;
        const group = name.startsWith("(") && name.endsWith(")");
        walk(full, group ? segments : [...segments, name]);
      } else if (/^page\.(tsx|ts|jsx|js|mdx)$/.test(name)) {
        routes.add(`/${segments.join("/")}`);
      }
    }
  };
  walk(base, []);
  return routes;
}

function dynamicMatch(routes, target) {
  const parts = target.split("/");
  for (const route of routes) {
    const r = route.split("/");
    if (!r.some((s) => s.startsWith("["))) continue;
    const catchAll = r.findIndex((s) => s.startsWith("[..."));
    const comparable = catchAll >= 0 ? r.slice(0, catchAll) : r;
    if (catchAll < 0 && r.length !== parts.length) continue;
    if (comparable.every((s, i) => s.startsWith("[") || s === parts[i])) return route;
  }
  return null;
}

export function loadRegistry(root = ROOT) {
  const errors = [];
  const meta = readYaml(root, "config/screens/applications.yaml");
  const frozen = freezeCodes(root);
  const additions = new Set((meta.designAdditions ?? []).map((d) => d.id));
  const contracts = contractIds(root);
  const routeCache = new Map();
  const routesOf = (appDir) => {
    if (!routeCache.has(appDir)) routeCache.set(appDir, appRoutes(root, appDir));
    return routeCache.get(appDir);
  };
  const apps = new Map(meta.applications.map((a) => [a.code, a]));
  const usedDesigns = new Map();
  const usedContracts = new Set();
  const screens = [];
  const ids = new Set();

  const checkDesigns = (where, designs) => {
    for (const code of designs) {
      if (!frozen.has(code) && !additions.has(code)) errors.push(`${where}: unknown design ${code}`);
      if (!usedDesigns.has(code)) usedDesigns.set(code, []);
      usedDesigns.get(code).push(where);
    }
  };
  const checkContracts = (where, list) => {
    for (const id of list) {
      if (!contracts.has(id)) errors.push(`${where}: unknown contract ${id}`);
      usedContracts.add(id);
    }
  };
  const addScreen = (screen) => {
    if (!/^[A-Z0-9]+(-[A-Z0-9]+)*$/.test(screen.id)) errors.push(`${screen.id}: malformed id`);
    if (ids.has(screen.id)) errors.push(`${screen.id}: duplicate id`);
    ids.add(screen.id);
    screens.push(screen);
  };

  for (const code of meta.shell.designs ?? []) checkDesigns("shell", [code]);
  for (const code of meta.states.designs ?? []) checkDesigns("states", [code]);

  for (const file of APP_FILES) {
    const doc = readYaml(root, `config/screens/${file}.yaml`);
    const app = apps.get(doc.application);
    if (!app) {
      errors.push(`${file}.yaml: unknown application ${doc.application}`);
      continue;
    }
    const implementedIn = doc.implementedIn;
    const inTarget = implementedIn === app.target;
    for (const group of doc.groups ?? []) {
      const where = `${app.code} / ${group.name}`;
      const groupRoutes = group.routes ?? [];
      for (const route of groupRoutes) {
        if (!routesOf(implementedIn).has(route)) errors.push(`${where}: no page for ${route} in ${implementedIn}`);
      }
      for (const [appDir, list] of Object.entries(group.elsewhere ?? {})) {
        for (const route of list) if (!routesOf(appDir).has(route)) errors.push(`${where}: no page for ${route} in ${appDir}`);
      }
      checkDesigns(where, group.designs ?? []);
      checkContracts(where, group.contracts ?? []);
      for (const entry of group.screens ?? []) {
        const s = typeof entry === "string" ? { name: entry } : entry;
        const id = s.id ?? `${app.code}-${slug(group.name)}-${slug(s.name)}`;
        const designs = s.designs ?? group.designs ?? [];
        if (s.designs) checkDesigns(`${id}`, s.designs);
        const routes = s.route ? [s.route] : groupRoutes;
        if (s.route && !routesOf(implementedIn).has(s.route)) errors.push(`${id}: no page for ${s.route} in ${implementedIn}`);
        let route = "absent";
        let target = null;
        if (s.targetRoute) {
          target = s.targetRoute;
          route = routesOf(implementedIn).has(s.targetRoute)
            ? "present"
            : dynamicMatch(routesOf(implementedIn), s.targetRoute)
              ? "dynamic"
              : "absent";
        } else if (routes.length) {
          route = inTarget ? "present" : "elsewhere";
        } else if (group.elsewhere) {
          route = "elsewhere";
        }
        addScreen({
          id,
          name: s.name,
          application: app.code,
          group: group.name,
          designs,
          design: designs.length ? "frozen" : (group.candidates ?? []).length ? "candidate" : "missing",
          candidates: group.candidates ?? [],
          routes,
          targetRoute: target,
          implementedIn,
          route,
          contracts: s.contracts ?? group.contracts ?? [],
          contract: (s.contracts ?? group.contracts ?? []).length ? "specified" : "unspecified",
          binding: PENDING,
          authenticatedTest: PENDING,
          deployment: PENDING,
        });
      }
    }
    for (const domain of doc.domains ?? []) {
      const where = `WB / ${domain.code}`;
      checkDesigns(where, domain.designs ?? []);
      for (const [name, list] of Object.entries(domain.screenDesigns ?? {})) {
        if (!domain.screens.includes(name)) errors.push(`${where}: screenDesigns names unknown screen ${name}`);
        checkDesigns(where, list);
      }
      for (const name of domain.screens) {
        const designs = domain.screenDesigns?.[name] ?? [];
        addScreen({
          id: `WB-${domain.code}-${slug(name)}`,
          name,
          application: "WB",
          group: `${domain.code} ${domain.name}`,
          domain: domain.code,
          repository: domain.repository ?? null,
          domainDesigns: domain.designs ?? [],
          designs,
          design: designs.length ? "frozen" : "external",
          candidates: [],
          routes: [],
          targetRoute: null,
          implementedIn: domain.repository ?? "unverified",
          route: "external",
          contracts: [],
          contract: "unspecified",
          binding: PENDING,
          authenticatedTest: PENDING,
          deployment: PENDING,
        });
      }
    }
  }

  const shell = meta.shell.screens.map((name) => ({ id: `SHELL-${slug(name)}`, name }));
  const states = meta.states.items.map((name) => ({ id: `STATE-${slug(name)}`, name }));
  const journeys = meta.journeys.map((j) => ({ id: `JRN-${slug(j.name)}`, ...j }));
  for (const item of [...shell, ...states, ...journeys]) {
    if (ids.has(item.id)) errors.push(`${item.id}: duplicate id`);
    ids.add(item.id);
  }

  const orphanDesigns = [...frozen, ...additions].filter((code) => !usedDesigns.has(code)).sort();
  const unusedContracts = [...contracts].filter((id) => !usedContracts.has(id)).sort();
  return { meta, apps, screens, shell, states, journeys, errors, orphanDesigns, unusedContracts, usedDesigns };
}

function count(list, key, value) {
  return list.filter((s) => s[key] === value).length;
}

export function renderReport(reg) {
  const lines = [];
  const out = (s = "") => lines.push(s);
  out("# Master Screen Registry — reconciliation report");
  out();
  out("Generated by `node scripts/screens/registry.mjs --write` from `config/screens/`. Do not edit by hand.");
  out("Target inventory: founder, 2026-12-02 (ADR-2026-12-02-02). A screen is complete only when every readiness");
  out("field is proven; this report shows evidence, not claims.");
  out();
  out("- **Design**: `frozen` = a UX Pilot Master Design Freeze frame; `candidate` = a UX Pilot screen outside the");
  out("  freeze, by name; `external` = held in the domain repository; `missing` = no design.");
  out("- **Route**: `present` = a page file exists in the target app; `elsewhere` = it exists, but in the app that");
  out("  serves the module today (it moves later); `dynamic` = a dynamic route may serve it (slug unverified);");
  out("  `external` = domain repository, not verifiable here; `absent` = no page.");
  out("- **Contract**: `specified` = a PL page contract (`docs/build-prompts/platform-page-manifest.json`) applies.");
  out("- Binding, authenticated test and deployment are `pending-verification` for every screen.");
  out("- A route present for a group means some page covers the group, not that every listed screen exists.");
  out();
  out("## Totals");
  out();
  out("| App | Target | Today | Screens | Design frozen | Candidate | Missing | Route present | Elsewhere | Absent | Contract |");
  out("| --- | --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |");
  let total = 0;
  for (const app of reg.meta.applications) {
    const list = reg.screens.filter((s) => s.application === app.code);
    total += list.length;
    out(
      `| ${app.code} ${app.name} | \`${app.target}\` | ${app.implementedToday ? `\`${app.implementedToday}\`` : "—"} | ${list.length} | ${count(list, "design", "frozen")} | ${count(list, "design", "candidate")} | ${count(list, "design", "missing")} | ${count(list, "route", "present") + count(list, "route", "dynamic")} | ${count(list, "route", "elsewhere")} | ${count(list, "route", "absent")} | ${count(list, "contract", "specified")} |`
    );
  }
  out(`| **All** | | | **${total}** | | | | | | | |`);
  out();
  out(`Plus ${reg.shell.length} shared shell components, ${reg.states.length} screen states and ${reg.journeys.length} cross-application journeys.`);
  out();

  for (const app of reg.meta.applications) {
    const list = reg.screens.filter((s) => s.application === app.code);
    out(`## ${app.code} — ${app.name}`);
    out();
    if (app.code === "WB") {
      const common = list.filter((s) => !s.domain);
      out("### Common Workbench screens");
      out();
      groupTable(common, out);
      out("### Domain screens");
      out();
      out("| Domain | Screens | Repository | Screens with a frozen design | Domain designs (screen not mapped) | Route |");
      out("| --- | ---: | --- | --- | --- | --- |");
      const domains = [...new Set(list.filter((s) => s.domain).map((s) => s.group))];
      for (const d of domains) {
        const ds = list.filter((s) => s.group === d);
        const mapped = ds.filter((s) => s.design === "frozen").map((s) => `${s.name} (${s.designs.map((x) => `\`${x}\``).join(" ")})`);
        const domainDesigns = ds[0].domainDesigns.map((x) => `\`${x}\``).join(" ");
        out(`| ${d} | ${ds.length} | ${ds[0].repository ? `\`${ds[0].repository}\`` : "not yet verified"} | ${mapped.join(", ") || "—"} | ${domainDesigns || "—"} | external |`);
      }
      out();
      continue;
    }
    groupTable(list, out);
  }

  out("## Shared application shell");
  out();
  out(`Target \`${reg.meta.shell.target}\`; designs ${reg.meta.shell.designs.map((d) => `\`${d}\``).join(", ")}. ${reg.meta.shell.note}`);
  out();
  out(reg.shell.map((s) => `\`${s.id}\``).join(", "));
  out();
  out("## Screen states");
  out();
  out(reg.states.map((s) => `\`${s.id}\``).join(", "));
  out();
  out("## Cross-application journeys");
  out();
  out("| ID | Sequence |");
  out("| --- | --- |");
  for (const j of reg.journeys) out(`| \`${j.id}\` | ${j.sequence.join(" → ")} |`);
  out();
  out("## Gaps found by reconciliation");
  out();
  out(`- UX Pilot designs not used by any screen: ${reg.orphanDesigns.length ? reg.orphanDesigns.map((d) => `\`${d}\``).join(", ") : "none"}.`);
  out(`- PL contracts not attached to any screen: ${reg.unusedContracts.length ? reg.unusedContracts.join(", ") : "none"}.`);
  const noDesign = reg.meta.applications
    .filter((a) => a.code !== "WB")
    .map((a) => {
      const groups = [...new Set(reg.screens.filter((s) => s.application === a.code && s.design === "missing").map((s) => s.group))];
      return groups.length ? `${a.code}: ${groups.join(", ")}` : null;
    })
    .filter(Boolean);
  out(`- Screen groups with no design at all: ${noDesign.length ? "" : "none"}`);
  for (const line of noDesign) out(`  - ${line}`);
  out();
  return lines.join("\n") + "\n";
}

function groupTable(list, out) {
  out("| Group | Screens | Design | Route | Contract | Evidence |");
  out("| --- | ---: | --- | --- | --- | --- |");
  const groups = [...new Set(list.map((s) => s.group))];
  for (const g of groups) {
    const gs = list.filter((s) => s.group === g);
    const first = gs[0];
    const uniq = (key) => [...new Set(gs.map((s) => s[key]))].join(" / ");
    const designs = [...new Set(gs.flatMap((s) => s.designs))];
    const routes = [...new Set(gs.flatMap((s) => s.routes))];
    const targets = gs.filter((s) => s.targetRoute).map((s) => `${s.targetRoute} (${s.route})`);
    const evidence = [
      designs.length ? designs.map((d) => `\`${d}\``).join(" ") : null,
      first.candidates.length ? `candidates: ${first.candidates.join("; ")}` : null,
      routes.length ? `${first.implementedIn}: ${routes.map((r) => `\`${r}\``).join(" ")}` : null,
      targets.length ? `target: ${targets.join(", ")}` : null,
      first.contracts.length ? first.contracts.join(" ") : null,
    ]
      .filter(Boolean)
      .join("; ");
    out(`| ${g} | ${gs.length} | ${uniq("design")} | ${uniq("route")} | ${uniq("contract")} | ${evidence || "—"} |`);
  }
  out();
}

function main() {
  const args = new Set(process.argv.slice(2));
  const reg = loadRegistry();
  if (reg.errors.length) {
    for (const e of reg.errors) console.error(`screen-registry: ${e}`);
    process.exit(1);
  }
  if (args.has("--json")) {
    process.stdout.write(JSON.stringify({ screens: reg.screens, shell: reg.shell, states: reg.states, journeys: reg.journeys }, null, 2));
    return;
  }
  const report = renderReport(reg);
  const reportFile = path.join(ROOT, REPORT_PATH);
  if (args.has("--write")) {
    writeFileSync(reportFile, report);
    console.log(`screen-registry: ${reg.screens.length} screens; wrote ${REPORT_PATH}`);
    return;
  }
  const current = existsSync(reportFile) ? readFileSync(reportFile, "utf8") : "";
  if (current !== report) {
    console.error(`screen-registry: ${REPORT_PATH} is out of date; run node scripts/screens/registry.mjs --write`);
    process.exit(1);
  }
  console.log(`screen-registry — OK (${reg.screens.length} screens)`);
}

if (import.meta.url === `file://${process.argv[1]}`) main();
