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

import {
  existsSync,
  readFileSync,
  writeFileSync,
  mkdirSync,
  readdirSync,
  realpathSync,
} from "node:fs";
import { resolve, join } from "node:path";
import { fileURLToPath } from "node:url";
import {
  checkPlaywrightReport,
  checkVisionManifest,
  sourceCommit,
  summarizeRelease,
} from "./release-evidence.mjs";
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
function checkLastRun(filePattern, titlePattern, options = {}) {
  try {
    return checkPlaywrightReport(
      JSON.parse(readFileSync(join(REPORT_DIR, "last-run.json"), "utf8")),
      filePattern,
      titlePattern,
      options
    );
  } catch {
    return {
      ok: false,
      matched: 0,
      projects: [],
      detail: "capture report is missing or malformed",
    };
  }
}

function run(cmd, opts = {}) {
  try {
    return { ok: true, output: execSync(cmd, { cwd: ROOT, encoding: "utf-8", ...opts }) };
  } catch (err) {
    return { ok: false, output: err instanceof Error ? err.message : String(err) };
  }
}

function checkScreenshots() {
  if (!existsSync(SCREENSHOT_DIR)) return { ok: false, count: 0 };
  const files = readdirSync(SCREENSHOT_DIR).filter((f) => f.endsWith(".png"));
  return { ok: files.length > 0, count: files.length };
}

function checkVisionReviews(options = {}) {
  return checkVisionManifest({
    reviewDir: REVIEW_DIR,
    screenshotDir: SCREENSHOT_DIR,
    captureReportPath: join(REPORT_DIR, "last-run.json"),
    promptPath: join(VISUAL_DIR, "prompts", "workbench-vision-review.md"),
    commit: sourceCommit(ROOT),
    ...options,
  });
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
  const evidenceOptions = checkOnly ? {} : { notBefore: Date.now() };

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
    const capture = checkLastRun(/visual-contract\.ui\.ts$/, undefined, evidenceOptions);
    steps.push({
      name: "Fixture matrix renders",
      status: sc.ok && capture.ok ? "pass" : "fail",
      detail:
        sc.ok && capture.ok
          ? `${sc.count} screenshots from an executed capture run`
          : capture.detail,
    });
  } else {
    const r = run("npx playwright test --config=tests/visual/playwright.config.ts");
    const sc = checkScreenshots();
    const capture = checkLastRun(/visual-contract\.ui\.ts$/, undefined, evidenceOptions);
    steps.push({
      name: "Fixture matrix renders",
      status: r.ok && sc.ok && capture.ok ? "pass" : "fail",
      detail: r.ok
        ? capture.ok
          ? `${sc.count} screenshots captured`
          : capture.detail
        : r.output.slice(0, 200),
    });
  }

  steps.push({
    name: "Visual regression approval",
    status: "pending",
    detail:
      "Screenshot capture is not baseline approval; approval evidence is not connected to this gate.",
  });

  // Step 4: Accessibility checks
  console.log("Step 4: Accessibility checks...");
  const a11y = checkLastRun(/accessibility\.ui\.ts$/, undefined, evidenceOptions);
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
    const vr = checkVisionReviews(evidenceOptions);
    steps.push({
      name: "Vision review",
      status: vr.ok ? "pass" : "fail",
      detail: vr.ok ? `${vr.total} reviews, avg ${vr.avg}, 0 blocking` : vr.detail,
    });
  } else {
    const r = run(
      `npx tsx ${join(VISUAL_DIR, "runners", "vision-reviewer.ts")} --screenshots ${SCREENSHOT_DIR} --out ${REVIEW_DIR}`
    );
    const vr = checkVisionReviews(evidenceOptions);
    steps.push({
      name: "Vision review",
      // The runner must succeed AND produce non-blocking reviews — a crashed
      // runner must not pass on stale review JSONs from an earlier run.
      status: r.ok && vr.ok ? "pass" : "fail",
      detail: !r.ok
        ? `vision runner failed: ${r.output.slice(0, 160)}`
        : vr.ok
          ? `${vr.total} reviews, avg ${vr.avg}, 0 blocking`
          : vr.detail,
    });
  }

  // Step 7: Action-state distinction
  console.log("Step 7: Action-state distinction...");
  const actionState = checkLastRun(
    /visual-contract\.ui\.ts$/,
    /action lifecycle states render distinctly/,
    evidenceOptions
  );
  steps.push({
    name: "Action-state distinction",
    status: "pending",
    detail: actionState.ok
      ? `Available awaiting-approval assertion passed across ${actionState.projects.length} breakpoints; ` +
        `complete six-state coverage remains unverified (${ACTION_LIFECYCLE_STATES.join(", ")}).`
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
  const causality = checkLastRun(/causality\/.*\.ui\.ts$/, undefined, evidenceOptions);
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

  const overall = summarizeRelease(steps, { checkOnly, skipVision });
  const report = {
    generatedAt: new Date().toISOString(),
    overall,
    ready: overall === "pass",
    mode: checkOnly ? "check-only" : skipVision ? "skip-vision" : "full",
    steps,
    humanWalkthrough: hw,
  };

  const reportPath = join(REPORT_DIR, "release-gate.json");
  writeFileSync(reportPath, JSON.stringify(report, null, 2));

  console.log(`\n=== Release Gate: ${overall.toUpperCase()} ===`);
  for (const s of steps) {
    const icon =
      s.status === "pass" ? "✓" : s.status === "fail" ? "✗" : s.status === "skip" ? "—" : "○";
    console.log(`  ${icon} ${s.name}: ${s.status} — ${s.detail}`);
  }
  console.log(`\nReport: ${reportPath}`);

  process.exitCode = overall === "pass" ? 0 : overall === "fail" ? 1 : 2;
}

if (
  process.argv[1] &&
  realpathSync(fileURLToPath(import.meta.url)) === realpathSync(resolve(process.argv[1]))
)
  main();
