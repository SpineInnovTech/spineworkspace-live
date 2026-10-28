import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { basename, extname, join } from "node:path";

export const EXPECTED_PROJECTS = ["desktop", "laptop", "tablet", "mobile"];
export const MAX_EVIDENCE_AGE_MS = 24 * 60 * 60 * 1000;
export const REQUIRED_CHECKS = [
  "Projection contract",
  "Component tests",
  "Fixture matrix renders",
  "Visual regression approval",
  "Accessibility checks",
  "Live backend schema conformance",
  "Vision review",
  "Action-state distinction",
  "Human walkthrough",
  "Spine-to-screen causality",
];
export const sha256 = (value) => createHash("sha256").update(value).digest("hex");
export function sourceCommit(root) {
  try {
    // A commit alone cannot identify uncommitted UI edits. Draft previews may
    // still be generated, but are not release evidence for that commit.
    if (
      execFileSync("git", ["status", "--porcelain", "--untracked-files=normal"], {
        cwd: root,
        encoding: "utf8",
        timeout: 5000,
      }).trim()
    )
      return null;
    return execFileSync("git", ["rev-parse", "HEAD"], {
      cwd: root,
      encoding: "utf8",
      timeout: 5000,
    }).trim();
  } catch {
    return null;
  }
}
export function summarizeRelease(steps, { checkOnly = false, skipVision = false } = {}) {
  if (steps.some((step) => step.status === "fail")) return "fail";
  if (
    checkOnly ||
    skipVision ||
    REQUIRED_CHECKS.some(
      (name) =>
        steps.filter((step) => step.name === name).length !== 1 ||
        steps.find((step) => step.name === name)?.status !== "pass"
    ) ||
    steps.some((step) => step.status !== "pass")
  )
    return "incomplete";
  return "pass";
}
function freshTimestamp(value, { now = Date.now(), notBefore = now - MAX_EVIDENCE_AGE_MS } = {}) {
  const timestamp = Date.parse(value);
  return (
    Number.isFinite(timestamp) &&
    timestamp >= Math.max(notBefore, now - MAX_EVIDENCE_AGE_MS) &&
    timestamp <= now + 1000
  );
}
export function checkPlaywrightReport(report, filePattern, titlePattern, options = {}) {
  const reject = (detail) => ({ ok: false, matched: 0, projects: [], detail });
  if (!freshTimestamp(report?.stats?.startTime, options))
    return reject("capture report is missing a fresh run timestamp");
  if (
    report.errors?.length ||
    report.stats.unexpected !== 0 ||
    report.stats.skipped !== 0 ||
    report.stats.flaky !== 0 ||
    !Number.isInteger(report.stats.expected) ||
    report.stats.expected < 1
  )
    return reject("capture report contains failed, skipped, flaky, or unexecuted tests");
  const hits = [];
  function walk(suites, file) {
    for (const suite of suites ?? []) {
      for (const spec of suite.specs ?? []) {
        const path = spec.file ?? suite.file ?? file ?? "";
        if (filePattern.test(path) && (!titlePattern || titlePattern.test(spec.title ?? "")))
          hits.push(spec);
      }
      walk(suite.suites, suite.file ?? file);
    }
  }
  walk(report.suites);
  if (!hits.length) return reject("no matching executed specs");
  const projects = new Set();
  for (const spec of hits) {
    const covered = new Set();
    if (spec.ok !== true || !spec.tests?.length)
      return reject("matching spec has no passing execution");
    for (const test of spec.tests) {
      covered.add(test.projectName);
      projects.add(test.projectName);
      if (
        test.expectedStatus !== "passed" ||
        test.status !== "expected" ||
        !test.results?.length ||
        test.results.some((result) => result.status !== "passed")
      )
        return reject("matching spec was skipped, retried after failure, or did not pass");
    }
    if (!EXPECTED_PROJECTS.every((project) => covered.has(project)))
      return reject("matching spec did not pass every required breakpoint");
  }
  return {
    ok: true,
    matched: hits.length,
    projects: [...projects],
    detail: `${hits.length} executed spec(s), all required breakpoints`,
  };
}

export function checkVisionManifest({
  reviewDir,
  screenshotDir,
  captureReportPath,
  promptPath,
  commit,
  now = Date.now(),
  notBefore,
}) {
  const reject = (detail) => ({ ok: false, blocking: -1, avg: -1, detail });
  try {
    const manifest = JSON.parse(readFileSync(join(reviewDir, "manifest.json"), "utf8"));
    if (manifest.schemaVersion !== 1 || manifest.dryRun !== false)
      return reject("vision evidence is a dry run or lacks verified provenance");
    if (!commit || manifest.sourceCommit !== commit)
      return reject("source is uncommitted or vision evidence belongs to another source revision");
    if (!freshTimestamp(manifest.generatedAt, { now, notBefore }))
      return reject("vision evidence is stale or undated");
    const captureBytes = readFileSync(captureReportPath);
    const capture = JSON.parse(captureBytes.toString("utf8"));
    const captured = checkPlaywrightReport(capture, /visual-contract\.ui\.ts$/, undefined, {
      now,
      notBefore,
    });
    if (!captured.ok) return reject(captured.detail);
    if (
      manifest.captureReportSha256 !== sha256(captureBytes) ||
      manifest.promptSha256 !== sha256(readFileSync(promptPath))
    )
      return reject("vision evidence does not match the current capture report or review prompt");
    const screenshots = readdirSync(screenshotDir)
      .filter((file) => /\.(png|jpe?g|webp)$/i.test(file))
      .sort();
    if (
      !screenshots.length ||
      manifest.totalReviews !== screenshots.length ||
      manifest.entries?.length !== screenshots.length
    )
      return reject("vision evidence does not cover all current screenshots");
    const seen = new Set();
    let score = 0;
    for (const entry of manifest.entries) {
      if (seen.has(entry.screenshot) || !screenshots.includes(entry.screenshot) || entry.error)
        return reject("duplicate, missing, or failed screenshot review");
      seen.add(entry.screenshot);
      const imagePath = join(screenshotDir, entry.screenshot);
      const modified = statSync(imagePath).mtimeMs;
      if (
        modified < Date.parse(capture.stats.startTime) - 1000 ||
        modified > Date.parse(manifest.generatedAt) + 1000
      )
        return reject("screenshot is not from the reviewed capture run");
      if (entry.screenshotSha256 !== sha256(readFileSync(imagePath)))
        return reject("screenshot changed after review");
      const review = entry.review;
      const doctrineKeys = [
        "spineDriven",
        "kpiExplainsWhy",
        "evidenceVisible",
        "freshnessVisible",
        "humanControlVisible",
        "agentMachineryHidden",
      ];
      if (
        !review ||
        !["highPriorityIssues", "quickWins", "affectedRegions", "recommendedChanges"].every((key) =>
          Array.isArray(review[key])
        ) ||
        !doctrineKeys.every((key) =>
          ["pass", "partial", "fail"].includes(review.doctrineChecks?.[key])
        ) ||
        review.screen !== basename(entry.screenshot, extname(entry.screenshot)) ||
        !Number.isFinite(review.overallScore) ||
        review.overallScore < 70 ||
        review.overallScore > 100 ||
        !Array.isArray(review.blockingIssues) ||
        review.blockingIssues.length ||
        entry.hasBlockingIssues !== false
      )
        return reject(
          "review is incomplete, below the required score, or contains blocking issues"
        );
      score += review.overallScore;
    }
    if (
      manifest.reviewsWithBlockingIssues !== 0 ||
      manifest.averageScore !== Math.round(score / screenshots.length)
    )
      return reject("vision summary disagrees with its individual reviews");
    return {
      ok: true,
      blocking: 0,
      avg: manifest.averageScore,
      total: manifest.totalReviews,
      detail: "fresh reviews match every current screenshot",
    };
  } catch {
    return reject("vision evidence is missing or malformed");
  }
}
