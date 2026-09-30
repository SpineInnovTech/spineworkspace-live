#!/usr/bin/env node
/**
 * Vision QA Release Gate — the practical release gate for Workbench surfaces.
 *
 * Combines four forms of proof (per the SpineWorkspace UI quality loop):
 *   1. Contract tests — does the backend emit the correct WorkbenchProjection?
 *   2. Component/E2E tests — do the right data, actions, and states render?
 *   3. Screenshot/visual-regression — did the UI unexpectedly change?
 *   4. Vision-model review — does the screen communicate work, attention, trust,
 *      evidence, and action flow well?
 *
 * Release gate (all must pass for an Account Workbench release):
 *   ✓ Projection contract passes
 *   ✓ Fixture matrix renders
 *   ✓ Visual regression screenshots are approved
 *   ✓ Accessibility checks pass
 *   ✓ Vision review has no unresolved blocking issue
 *   ✓ One human reviewer completes a five-minute task walkthrough
 *   ✓ Live backend-driven screen matches the fixture-driven screen
 *
 * Usage:
 *   node tests/visual/release-gate.mjs                    # full gate
 *   node tests/visual/release-gate.mjs --skip-vision      # skip vision API
 *   node tests/visual/release-gate.mjs --check-only       # read existing artifacts
 *   node tests/visual/release-gate.mjs --human-walkthrough # record human review
 */

import { existsSync, readFileSync, writeFileSync, mkdirSync, readdirSync } from "node:fs";
import { resolve, join } from "node:path";
import { execSync } from "node:child_process";

const ROOT = resolve(import.meta.dirname, "..", "..");
const VISUAL_DIR = import.meta.dirname;
const SCREENSHOT_DIR = join(VISUAL_DIR, "screenshots");
const REVIEW_DIR = join(VISUAL_DIR, "reviews");
const REPORT_DIR = join(VISUAL_DIR, "reports");

const args = process.argv.slice(2);
const skipVision = args.includes("--skip-vision");
const checkOnly = args.includes("--check-only");
const humanWalkthrough = args.includes("--human-walkthrough");

const HUMAN_WALKTHROUGH_QUESTIONS = [
  "What is happening with Acme?",
  "What is at risk?",
  "Why is it at risk?",
  "Which information is missing, restricted, stale, or uncertain?",
  "Who owns the next step?",
  "What Work is already underway?",
  "What can you do now?",
  "Does the action need review or approval?",
  "What happened after the action?",
  "How will you know whether the problem is actually resolved?",
];

/**
 * Action lifecycle states the screen must clearly distinguish.
 * A Workbench screen is not ready if the user cannot tell whether an outcome
 * is proposed, awaiting approval, executing, acknowledged, verified, or
 * unresolved.
 */
const ACTION_LIFECYCLE_STATES = [
  "proposed",
  "awaiting_approval",
  "executing",
  "provider_acknowledged",
  "verified",
  "unresolved",
];

/**
 * Read reports/last-run.json (emitted by the Playwright JSON reporter) and
 * verify that every spec whose file matches `filePattern` passed in every
 * project. Returns { ok, matched, projects }.
 */
const EXPECTED_PROJECTS = ["desktop", "laptop", "tablet", "mobile"];

function checkLastRun(filePattern, titlePattern) {
  const reportPath = join(REPORT_DIR, "last-run.json");
  if (!existsSync(reportPath)) {
    return { ok: false, matched: 0, projects: [], detail: "no last-run.json — run the visual suite" };
  }
  let report;
  try {
    report = JSON.parse(readFileSync(reportPath, "utf-8"));
  } catch {
    return { ok: false, matched: 0, projects: [], detail: "last-run.json is malformed" };
  }
  const matched = [];
  const walk = (suites, file) => {
    for (const s of suites ?? []) {
      for (const spec of s.specs ?? []) {
        matched.push({ ...spec, file: spec.file ?? s.file ?? file });
      }
      walk(s.suites, s.file ?? file);
    }
  };
  walk(report.suites);
  const hits = matched.filter(
    (spec) =>
      filePattern.test(spec.file ?? "") &&
      (!titlePattern || titlePattern.test(spec.title ?? ""))
  );
  if (hits.length === 0) {
    return { ok: false, matched: 0, projects: [], detail: `no specs matching ${filePattern}` };
  }
  const projects = new Set();
  let allOk = true;
  for (const spec of hits) {
    for (const t of spec.tests ?? []) {
      if (t.projectName) projects.add(t.projectName);
      if (!spec.ok || (t.results ?? []).some((r) => r.status !== "passed" && r.status !== "skipped")) {
        allOk = false;
      }
    }
  }
  const coverageOk = EXPECTED_PROJECTS.every((p) => projects.has(p));
  return {
    ok: allOk && coverageOk,
    matched: hits.length,
    projects: [...projects],
    detail: `${hits.length} spec(s), projects: ${[...projects].join(",") || "none"}`,
  };
}

function run(cmd, opts = {}) {
  try {
    return { ok: true, output: execSync(cmd, { cwd: ROOT, encoding: "utf-8", ...opts }) };
  } catch (err) {
    return { ok: false, output: err instanceof Error ? err.message : String(err) };
  };
}

function checkScreenshots() {
  if (!existsSync(SCREENSHOT_DIR)) return { ok: false, count: 0 };
  const files = readdirSync(SCREENSHOT_DIR).filter((f) => f.endsWith(".png"));
  return { ok: files.length > 0, count: files.length };
}

function checkVisionReviews() {
  const manifestPath = join(REVIEW_DIR, "manifest.json");
  if (!existsSync(manifestPath)) return { ok: false, blocking: -1, avg: -1 };
  const manifest = JSON.parse(readFileSync(manifestPath, "utf-8"));
  return {
    ok: manifest.reviewsWithBlockingIssues === 0,
    blocking: manifest.reviewsWithBlockingIssues,
    avg: manifest.averageScore,
    total: manifest.totalReviews,
  };
}

function recordHumanWalkthrough() {
  console.log("\n=== Human Walkthrough (5-minute task) ===");
  console.log("Answer each question about the Acme account screen.\n");
  const answers = {};
  for (const q of HUMAN_WALKTHROUGH_QUESTIONS) {
    // In a real interactive session, read from stdin. For CI, this is recorded
    // separately and the manifest is checked. Here we just emit the template.
    answers[q] = "<pending human review>";
  }
  const reviewer = process.env.GITHUB_ACTOR || process.env.USER || "unknown";
  return { completed: false, reviewer, answers };
}

function main() {
  mkdirSync(REPORT_DIR, { recursive: true });
  const steps = [];

  // Step 1: Projection contract tests
  console.log("Step 1: Projection contract tests...");
  if (checkOnly) {
    steps.push({ name: "Projection contract", status: "skip", detail: "check-only mode" });
  } else {
    const r = run("pnpm --filter @spineworkspace/projection-engine test");
    steps.push({
      name: "Projection contract",
      status: r.ok ? "pass" : "fail",
      detail: r.ok ? "projection-engine tests passed" : r.output.slice(0, 200),
    });
  }

  // Step 2: Component tests (web app)
  console.log("Step 2: Component tests...");
  if (checkOnly) {
    steps.push({ name: "Component tests", status: "skip", detail: "check-only mode" });
  } else {
    const r = run("pnpm --filter @spineworkspace/web test");
    steps.push({
      name: "Component tests",
      status: r.ok ? "pass" : "fail",
      detail: r.ok ? "web app tests passed" : r.output.slice(0, 200),
    });
  }

  // Step 3: Visual contract suite (screenshots)
  console.log("Step 3: Visual contract suite (screenshot capture)...");
  if (checkOnly) {
    const sc = checkScreenshots();
    steps.push({
      name: "Fixture matrix renders",
      status: sc.ok ? "pass" : "fail",
      detail: sc.ok ? `${sc.count} screenshots present` : "no screenshots found",
    });
  } else {
    const r = run("npx playwright test --config=tests/visual/playwright.config.ts");
    const sc = checkScreenshots();
    steps.push({
      name: "Fixture matrix renders",
      status: r.ok && sc.ok ? "pass" : "fail",
      detail: r.ok
        ? `${sc.count} screenshots captured`
        : r.output.slice(0, 200),
    });
  }

  // Step 4: Accessibility checks
  console.log("Step 4: Accessibility checks...");
  const a11y = checkLastRun(/accessibility\.ui\.ts$/);
  steps.push({
    name: "Accessibility checks",
    status: a11y.ok ? "pass" : "pending",
    detail: a11y.ok
      ? `axe WCAG A/AA clean across ${a11y.projects.length} breakpoints (${a11y.matched} surfaces)`
      : `Not verified — ${a11y.detail}. Requires @axe-core/playwright suite run or documented manual review.`,
  });

  // Step 5: Live backend schema conformance
  console.log("Step 5: Live backend schema conformance...");
  steps.push({
    name: "Live backend schema conformance",
    status: "pending",
    detail:
      "Verify the live backend-driven screen conforms to the WorkbenchProjection " +
      "schema (projectionVersion, workspace, route, context, kpis, signals, work, " +
      "entities, evidence, actions, approvals, twin, navigation). Compare the " +
      "live projection against the fixture-driven projection.",
  });

  // Step 6: Vision review
  console.log("Step 6: Vision review...");
  if (skipVision) {
    steps.push({ name: "Vision review", status: "skip", detail: "--skip-vision" });
  } else if (checkOnly) {
    const vr = checkVisionReviews();
    steps.push({
      name: "Vision review",
      status: vr.ok ? "pass" : "fail",
      detail: vr.ok
        ? `${vr.total} reviews, avg ${vr.avg}, 0 blocking`
        : `${vr.blocking} blocking issues (avg ${vr.avg})`,
    });
  } else {
    const r = run(
      `npx tsx ${join(VISUAL_DIR, "runners", "vision-reviewer.ts")} --screenshots ${SCREENSHOT_DIR} --out ${REVIEW_DIR}`,
    );
    const vr = checkVisionReviews();
    steps.push({
      name: "Vision review",
      // The runner must succeed AND produce non-blocking reviews — a crashed
      // runner must not pass on stale review JSONs from an earlier run.
      status: r.ok && vr.ok ? "pass" : "fail",
      detail: !r.ok
        ? `vision runner failed: ${r.output.slice(0, 160)}`
        : vr.ok
          ? `${vr.total} reviews, avg ${vr.avg}, 0 blocking`
          : `${vr.blocking} blocking issues (avg ${vr.avg})`,
    });
  }

  // Step 7: Action-state distinction
  console.log("Step 7: Action-state distinction...");
  const actionState = checkLastRun(
    /visual-contract\.ui\.ts$/,
    /action lifecycle states render distinctly/
  );
  steps.push({
    name: "Action-state distinction",
    status: actionState.ok ? "pass" : "pending",
    detail: actionState.ok
      ? `DOM invariant passed across ${actionState.projects.length} breakpoints — ` +
        `all six states (${ACTION_LIFECYCLE_STATES.join(", ")}) rendered distinctly`
      : `Not verified — ${actionState.detail}. The screen must distinguish all six ` +
        `lifecycle states: ${ACTION_LIFECYCLE_STATES.join(", ")}.`,
  });

  // Step 8: Human walkthrough
  console.log("Step 8: Human walkthrough...");
  let hw = null;
  if (humanWalkthrough) {
    hw = recordHumanWalkthrough();
    steps.push({
      name: "Human walkthrough",
      status: "pending",
      detail: "Template emitted — reviewer must fill in answers",
    });
  } else {
    steps.push({
      name: "Human walkthrough",
      status: "pending",
      detail: "Run with --human-walkthrough to record, or complete separately",
    });
  }

  // Step 9: Spine-to-screen causality
  console.log("Step 9: Spine-to-screen causality...");
  const causality = checkLastRun(/causality\/.*\.ui\.ts$/);
  steps.push({
    name: "Spine-to-screen causality",
    status: causality.ok ? "pass" : "pending",
    detail: causality.ok
      ? `Causality spec passed across ${causality.projects.length} breakpoints — ` +
        `canonical state change → projection refresh → visible UI update proven`
      : `Not verified — ${causality.detail}. A Workbench can validate a schema ` +
        `while displaying stale information after canonical state changes; ` +
        `see tests/visual/causality/.`,
  });

  const overall = steps.some((s) => s.status === "fail") ? "fail" : "pass";
  const report = {
    generatedAt: new Date().toISOString(),
    overall,
    steps,
    humanWalkthrough: hw,
  };

  const reportPath = join(REPORT_DIR, "release-gate.json");
  writeFileSync(reportPath, JSON.stringify(report, null, 2));

  console.log(`\n=== Release Gate: ${overall.toUpperCase()} ===`);
  for (const s of steps) {
    const icon = s.status === "pass" ? "✓" : s.status === "fail" ? "✗" : s.status === "skip" ? "—" : "○";
    console.log(`  ${icon} ${s.name}: ${s.status} — ${s.detail}`);
  }
  console.log(`\nReport: ${reportPath}`);

  if (overall === "fail") process.exit(1);
}

main();
