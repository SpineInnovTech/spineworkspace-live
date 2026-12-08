#!/usr/bin/env node
/**
 * UI reconciliation gate for Marketing and Spine Platform.
 *
 * Joins the 59-screen UX Pilot programme, the approved frame sources, the design-coverage map,
 * the Platform acceptance matrix and the frame markers actually present in `apps/platform`.
 * It never trusts a frame, a typecheck or a backend binding as proof of frontend completion:
 * a screen is `applied` only when its marker exists in production code.
 *
 *   node scripts/validate/check-ui-reconciliation.mjs [--write]
 */
import { existsSync, readFileSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = fileURLToPath(new URL("../..", import.meta.url));
const SCREEN_INDEX_PATH = "docs/operations/ux-pilot-screen-index.json";
const FREEZE_README_PATH = "docs/design/master-design-freeze/README.md";
const IMPORTS_README_PATH = "docs/design/ux-pilot-imports/README.md";
const COVERAGE_MAP_PATH = "apps/platform/lib/design-coverage-map.json";
const MATRIX_PATH = "docs/operations/platform-acceptance-matrix.json";
const REPORT_PATH = "docs/operations/ui-reconciliation-report.json";
const PLATFORM_DIR = "apps/platform";
const SHELLS = new Set(["outside", "global", "agentic", "operator"]);
const OUT_OF_PLATFORM =
  "Outside the platform implementation scope (workspace, operator or no routed destination).";
const PROGRAM_BLOCKERS = new Map([
  [
    2,
    "Console onboarding intentionally redirects to Overview (founder decision); the onboarding frame belongs to One Auth.",
  ],
  [
    14,
    "Living Context & Memory has its own route and still needs an approved design reference.",
  ],
  [15, "Legacy frame lives only in UX Pilot (source gap); /memory has no applied marker."],
  [
    17,
    "Bundles and projection inventories require scoped owner contracts; the page does not report synthetic rows.",
  ],
  [
    18,
    "Authorized excerpt search is wired; object listing, previews, upload and download are unbound.",
  ],
  [
    19,
    "Continuity & Checkpoints still needs an approved reference; Relationship & Lineage is part of Fabric.",
  ],
  [24, "Evaluation runner, versioned bundle selection, suite results and traces are unbound."],
  [
    25,
    "Local draft editing is available; prompt persistence and registration are unbound. Tools are managed in Capability Fabric.",
  ],
  [
    31,
    "Legacy frame lives only in UX Pilot (source gap); its usage/health subject is not the runtime/service destination.",
  ],
  [
    44,
    "Service Management Detail is a subview of /operations/services, which already carries PLT-SVC-001.",
  ],
  [
    46,
    "Details and switcher preview are composed; scoped registry reads and registration remain unbound.",
  ],
  [52, "Unified Inbox has no routed Console destination yet."],
  [53, "Global Search Results has no routed Console destination yet."],
  [
    56,
    "Bounded verification receipts are wired; the full evidence index, retention and exports remain unbound.",
  ],
]);

const read = (path) => readFileSync(join(ROOT, path), "utf8");
const readJson = (path) => JSON.parse(read(path));

function tableRows(markdown) {
  return markdown
    .split("\n")
    .filter((line) => line.trim().startsWith("|"))
    .map((line) =>
      line
        .split("|")
        .slice(1, -1)
        .map((cell) => cell.trim())
    )
    .filter(
      (cells) =>
        cells.length >= 3 &&
        !cells.every((cell) => /^:?-+:?$/.test(cell)) &&
        !["code", "file"].includes((cells[0] ?? "").toLowerCase())
    );
}

function backticks(value) {
  return [...value.matchAll(/`([^`]+)`/g)].map((match) => match[1]);
}

function walk(dir, filter, found = []) {
  if (!existsSync(dir)) return found;
  for (const entry of readdirSync(dir)) {
    if (entry === "node_modules" || entry === ".next") continue;
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) walk(full, filter, found);
    else if (filter(full)) found.push(full);
  }
  return found;
}

/** Freeze table: | Code | Screen | Application | `designId` | [file](screens/x.html) | */
const freezeFrames = new Map();
for (const cells of tableRows(read(FREEZE_README_PATH))) {
  const code = cells[0];
  const designIds = backticks(cells[3] ?? "");
  const fileLink = /\(([^)]+\.html)\)/.exec(cells[4] ?? "");
  if (!code || code === "Code" || designIds.length !== 1 || !fileLink) continue;
  freezeFrames.set(code, {
    code,
    screen: cells[1],
    app: cells[2],
    uxpilotDesignId: designIds[0],
    source: join("docs/design/master-design-freeze", fileLink[1]),
  });
}

/** Imports table: | `file.html` | "27 · Name (PLT-GOV-001)" | `designId` | routes | */
const importedFrames = new Map();
for (const cells of tableRows(read(IMPORTS_README_PATH))) {
  const file = backticks(cells[0] ?? "")[0] ?? (cells[0] ?? "").replaceAll("`", "");
  const designId = backticks(cells[2] ?? "")[0] ?? (cells[2] ?? "").replaceAll("`", "");
  const code = /\(([A-Z0-9-]+)\)/.exec(cells[1] ?? "")?.[1];
  if (!file || !designId || !code) continue;
  importedFrames.set(designId, {
    code,
    screen: cells[1],
    uxpilotDesignId: designId,
    source: join("docs/design/ux-pilot-imports", file),
  });
}

/** Frames that live only in UX Pilot; recorded with their design id and a source gap. */
const uxpilotOnlyFrames = new Map([
  [
    "Memory Stores",
    { code: "Memory Stores", uxpilotDesignId: "KhfWWAUxoMteAZSZ4iRA", source: null },
  ],
  [
    "Usage and Health",
    { code: "Usage and Health", uxpilotDesignId: "7cKTnejXy0WQwGQybdk2", source: null },
  ],
]);

const screenIndex = readJson(SCREEN_INDEX_PATH);
const coverage = readJson(COVERAGE_MAP_PATH);
const matrix = readJson(MATRIX_PATH);
const frameById = new Map((coverage.frames ?? []).map((frame) => [frame.id, frame]));
const externalById = new Map((coverage.externalFrames ?? []).map((frame) => [frame.id, frame]));
const appliedEntries = coverage.appliedInCode ?? [];

const codeRoots = {
  platform: "apps/platform",
  marketing: "apps/marketing",
  "agentic-home": "apps/agentic-home",
};
const markersByApp = new Map();
for (const [app, root] of Object.entries(codeRoots)) {
  const found = new Set();
  for (const file of walk(
    join(ROOT, root),
    (full) => /\.(tsx|ts)$/.test(full) && !full.includes(".test.")
  )) {
    for (const match of readFileSync(file, "utf8").matchAll(
      /data-uxpilot-frame="([A-Za-z0-9-]+)"/g
    ))
      found.add(match[1]);
  }
  markersByApp.set(app, found);
}
const markers = markersByApp.get("platform") ?? new Set();

const problems = [];
const screens = [];
const byNumber = new Map();
for (const screen of screenIndex.screens ?? []) {
  if (byNumber.has(screen.screen)) problems.push(`screen ${screen.screen}: duplicate number`);
  byNumber.set(screen.screen, screen);
  if (!Number.isInteger(screen.screen) || screen.screen < 1 || screen.screen > 59)
    problems.push(`screen ${screen.screen}: outside 1..59`);
  if (!SHELLS.has(screen.shell))
    problems.push(`screen ${screen.screen}: unknown shell ${screen.shell}`);
  const candidate = screen.reviewCandidate;
  if (candidate) {
    const { designId, route } = candidate;
    if (screen.frame || !/^[A-Za-z0-9-]+$/.test(designId ?? "") || !screen.destinations?.some(
      (destination) => destination.app === "platform" && destination.route === route
    )) {
      problems.push(`screen ${screen.screen}: review candidate must name one Platform destination without an approved frame`);
    } else {
      const page = `${PLATFORM_DIR}/app/(shell)${route}/page.tsx`;
      if (!existsSync(join(ROOT, page)) || !read(page).includes(`data-uxpilot-candidate="${designId}"`)) {
        problems.push(`screen ${screen.screen}: review candidate ${designId} is not rendered at ${route}`);
      }
    }
  }
  if (!screen.frame) {
    if (typeof screen.designGap !== "string" || !screen.designGap.trim()) {
      problems.push(`screen ${screen.screen}: missing frame needs an explicit design gap`);
    }
    screens.push({
      screen: screen.screen,
      name: screen.name,
      shell: screen.shell,
      status: "missing-frame",
      routes: (screen.destinations ?? []).map(({ route }) => route),
      blocker: screen.designGap,
      ...(candidate ? { candidateImplementation: candidate } : {}),
    });
    continue;
  }
  const imported = importedFrames.get(screen.frame);
  const freeze = imported ? null : freezeFrames.get(screen.frame);
  const extra = imported || freeze ? null : uxpilotOnlyFrames.get(screen.frame);
  const designId =
    imported?.uxpilotDesignId ?? freeze?.uxpilotDesignId ?? extra?.uxpilotDesignId ?? screen.frame;
  const source = imported?.source ?? freeze?.source ?? extra?.source ?? null;
  const code = imported?.code ?? freeze?.code ?? extra?.code ?? screen.frame;
  if (!source && !extra)
    problems.push(
      `screen ${screen.screen}: frame ${screen.frame} has no recorded source or design id`
    );
  else if (source && !existsSync(join(ROOT, source)))
    problems.push(`screen ${screen.screen}: source ${source} is missing`);
  const registered = appliedEntries.find(({ frame }) => frame === screen.frame);
  const expectedMarker = registered?.markerValue ?? screen.frame;
  const marker = registered && markers.has(expectedMarker) ? expectedMarker : null;
  const routes = (screen.destinations ?? []).map((destination) => destination.route);
  screens.push({
    screen: screen.screen,
    name: screen.name,
    shell: screen.shell,
    frame: screen.frame,
    ...(screen.subviewFrames ? { subviewFrames: screen.subviewFrames } : {}),
    frameCode: code,
    uxpilotDesignId: designId,
    source,
    routes,
    status: marker ? "applied" : source ? "framed" : "framed-only",
    sourceGap: Boolean(!source),
    appliedMarker: marker,
    blocker: marker ? null : (PROGRAM_BLOCKERS.get(screen.screen) ?? OUT_OF_PLATFORM),
  });
}
if ((screenIndex.screens ?? []).length !== 59)
  problems.push(
    `screen index must contain 59 screens, found ${(screenIndex.screens ?? []).length}`
  );

// Applied frames must map to a recorded frame and its marker must exist in code.
const appliedFrames = [];
for (const entry of appliedEntries) {
  const frame = frameById.get(entry.frame) ?? externalById.get(entry.frame);
  if (!frame) problems.push(`${entry.frame}: applied marker for an unknown frame`);
  const markerValue = entry.markerValue ?? entry.frame;
  const app = entry.app ?? frame?.app ?? "platform";
  const appMarkers = markersByApp.get(app) ?? new Set();
  if (!appMarkers.has(markerValue))
    problems.push(
      `${entry.frame}: marker data-uxpilot-frame="${markerValue}" not found in ${codeRoots[app] ?? app}`
    );
  appliedFrames.push({
    frame: entry.frame,
    markerValue,
    surface: entry.surface ?? null,
    routes: frame?.destinations ?? [],
  });
}

const designedRoutes = new Set();
for (const frame of coverage.frames ?? [])
  for (const route of frame.destinations ?? []) designedRoutes.add(route);
const appliedRoutes = new Set(appliedFrames.flatMap((frame) => frame.routes));
const destinations = matrix.destinations ?? [];
const backlog = destinations.filter((destination) => !designedRoutes.has(destination.route));
const candidateRoutes = new Set(screens.flatMap((screen) => screen.candidateImplementation?.route ?? []));
const backlogByGroup = Object.fromEntries(
  Object.entries(Object.groupBy(backlog, ({ group }) => group))
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([group, rows]) => [group, {
      total: rows.length,
      bound: rows.filter(({ binding }) => binding === "bound").length,
      unbound: rows.filter(({ binding }) => binding !== "bound").length,
      withCandidateImplementation: rows.filter(({ route }) => candidateRoutes.has(route)).length,
    }])
);

for (const screen of byNumber.values()) {
  for (const destination of screen.destinations ?? []) {
    if (destination.app !== "platform") continue;
    if (
      !destinations.some((entry) => entry.route === destination.route) &&
      !["/login", "/onboarding", "/usage"].includes(destination.route)
    ) {
      problems.push(
        `screen ${screen.screen}: route ${destination.route} is not in the acceptance matrix`
      );
    }
  }
}

if (problems.length > 0) {
  console.error("✗ UI reconciliation invalid:\n");
  for (const problem of problems) console.error(`  - ${problem}`);
  process.exit(1);
}

const summary = {
  screens: screens.length,
  screensApplied: screens.filter((screen) => screen.status === "applied").length,
  screensFramedOnly: screens.filter((screen) => screen.status === "framed" || screen.status === "framed-only").length,
  screensMissing: screens.filter(
    (screen) =>
      screen.status !== "applied" && screen.status !== "framed" && screen.status !== "framed-only"
  ).length,
  screensFramedOnlyWithoutSource: screens.filter((screen) => screen.sourceGap).length,
  screensWithCandidateImplementation: screens.filter((screen) => screen.candidateImplementation).length,
  framesRecorded: (coverage.frames?.length ?? 0) + (coverage.externalFrames?.length ?? 0),
  framesApplied: appliedFrames.length,
  destinations: destinations.length,
  destinationsDesigned: destinations.filter((destination) => designedRoutes.has(destination.route))
    .length,
  destinationsApplied: destinations.filter((destination) => appliedRoutes.has(destination.route)).length,
  destinationsBacklog: backlog.length,
  backlogWithCandidateImplementation: backlog.filter(({ route }) => candidateRoutes.has(route)).length,
};
const report = {
  version: "ui-reconciliation.v1",
  generatedFrom: {
    screenIndex: SCREEN_INDEX_PATH,
    freeze: FREEZE_README_PATH,
    imports: IMPORTS_README_PATH,
    coverage: COVERAGE_MAP_PATH,
    acceptanceMatrix: MATRIX_PATH,
    platformMarkers: `${PLATFORM_DIR}/**/*.{ts,tsx}`,
  },
  note: "Applied means a registered frame marker was found, not full visual or functional parity. Screen implementation, backend bindings and deployment evidence are tracked separately.",
  summary,
  screens,
  appliedFrames,
  backlogByGroup,
  backlog: backlog.map(({ route, label, group, module, binding }) => ({
    route,
    label,
    group,
    module,
    binding,
    ...(candidateRoutes.has(route) ? { candidateImplementation: true } : {}),
  })),
};

const serialized = `${JSON.stringify(report, null, 2)}\n`;
if (process.argv.includes("--write")) {
  writeFileSync(join(ROOT, REPORT_PATH), serialized);
  console.log(`${REPORT_PATH} — written`);
} else if (!existsSync(join(ROOT, REPORT_PATH)) || read(REPORT_PATH) !== serialized) {
  console.error(`${REPORT_PATH} is stale; run pnpm audit:ui-reconciliation`);
  process.exit(1);
}

console.log(
  `✓ UI reconciliation valid — ${summary.screens} screens (${summary.screensApplied} applied, ` +
    `${summary.screensFramedOnly} framed-only, ${summary.screensMissing} awaiting approval; ` +
    `${summary.screensWithCandidateImplementation} candidate implementations), ` +
    `${summary.framesApplied}/${summary.framesRecorded} frames applied, ` +
    `${summary.destinationsDesigned}/${summary.destinations} destinations designed, ` +
    `${summary.destinationsBacklog} in backlog`
);
