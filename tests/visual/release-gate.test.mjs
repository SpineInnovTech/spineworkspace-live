import assert from "node:assert/strict";
import test from "node:test";
import {
  copyFileSync,
  mkdtempSync,
  mkdirSync,
  readFileSync,
  rmSync,
  symlinkSync,
  utimesSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";
import {
  checkPlaywrightReport,
  checkVisionManifest,
  EXPECTED_PROJECTS,
  MAX_EVIDENCE_AGE_MS,
  REQUIRED_CHECKS,
  sha256,
  summarizeRelease,
} from "./release-evidence.mjs";

const now = Date.now();
const report = () => ({
  stats: {
    startTime: new Date(now - 5000).toISOString(),
    expected: 12,
    unexpected: 0,
    skipped: 0,
    flaky: 0,
  },
  errors: [],
  suites: [
    "suites/visual-contract.ui.ts",
    "suites/accessibility.ui.ts",
    "causality/spine-to-screen.ui.ts",
  ].map((file) => ({
    file,
    specs: [
      {
        file,
        title: "action lifecycle states render distinctly",
        ok: true,
        tests: EXPECTED_PROJECTS.map((projectName) => ({
          projectName,
          expectedStatus: "passed",
          status: "expected",
          results: [{ status: "passed" }],
        })),
      },
    ],
  })),
});
const passedSteps = () => REQUIRED_CHECKS.map((name) => ({ name, status: "pass" }));

test("release summary requires every named proof, never treating omitted/skipped/pending checks as success", () => {
  assert.equal(summarizeRelease(passedSteps()), "pass");
  for (const status of ["skip", "pending", "unknown"]) {
    const steps = passedSteps();
    steps[0].status = status;
    assert.equal(summarizeRelease(steps), "incomplete");
  }
  assert.equal(summarizeRelease(passedSteps().slice(1)), "incomplete");
  assert.equal(summarizeRelease([...passedSteps(), passedSteps()[0]]), "incomplete");
  assert.equal(summarizeRelease([]), "incomplete");
  assert.equal(summarizeRelease(passedSteps(), { checkOnly: true }), "incomplete");
  assert.equal(summarizeRelease(passedSteps(), { skipVision: true }), "incomplete");
  assert.equal(summarizeRelease([{ name: "test", status: "fail" }]), "fail");
});

test("Playwright proof accepts only fresh actual passes across every breakpoint for every spec", () => {
  assert.equal(checkPlaywrightReport(report(), /visual-contract/, undefined, { now }).ok, true);
  const cases = [
    (r) => {
      r.stats.startTime = new Date(now - MAX_EVIDENCE_AGE_MS - 1).toISOString();
    },
    (r) => {
      r.stats.skipped = 1;
    },
    (r) => {
      r.stats.expected = 0;
    },
    (r) => {
      delete r.stats.expected;
    },
    (r) => {
      r.errors.push({ message: "teardown failure" });
    },
    (r) => {
      r.suites[0].specs[0].tests[0].results = [];
    },
    (r) => {
      r.suites[0].specs[0].tests[0].results = [{ status: "skipped" }];
    },
    (r) => {
      r.suites[0].specs[0].tests[0].results = [{ status: "failed" }, { status: "passed" }];
    },
    (r) => {
      r.suites[0].specs[0].tests[0].expectedStatus = "failed";
    },
    (r) => {
      r.suites[0].specs.push({
        ...structuredClone(r.suites[0].specs[0]),
        tests: r.suites[0].specs[0].tests.slice(1),
      });
    },
  ];
  for (const mutate of cases) {
    const candidate = report();
    mutate(candidate);
    assert.equal(checkPlaywrightReport(candidate, /visual-contract/, undefined, { now }).ok, false);
  }
  assert.equal(
    checkPlaywrightReport(report(), /visual-contract/, undefined, { now, notBefore: now }).ok,
    false
  );
});

function fixture() {
  const root = mkdtempSync(join(tmpdir(), "visual-evidence-"));
  const screenshotDir = join(root, "screenshots");
  const reviewDir = join(root, "reviews");
  mkdirSync(screenshotDir);
  mkdirSync(reviewDir);
  const screenshot = "account-desktop.png";
  writeFileSync(join(screenshotDir, screenshot), Buffer.from("owned test image bytes"));
  utimesSync(join(screenshotDir, screenshot), new Date(now - 2000), new Date(now - 2000));
  const captureReportPath = join(root, "last-run.json");
  writeFileSync(captureReportPath, JSON.stringify(report()));
  const promptPath = join(root, "prompt.md");
  writeFileSync(promptPath, "owned review prompt");
  const manifest = {
    schemaVersion: 1,
    dryRun: false,
    sourceCommit: "candidate",
    generatedAt: new Date(now - 1000).toISOString(),
    captureReportSha256: sha256(readFileSync(captureReportPath)),
    promptSha256: sha256(readFileSync(promptPath)),
    totalReviews: 1,
    reviewsWithBlockingIssues: 0,
    averageScore: 80,
    entries: [
      {
        screenshot,
        screenshotSha256: sha256(readFileSync(join(screenshotDir, screenshot))),
        hasBlockingIssues: false,
        review: {
          screen: "account-desktop",
          overallScore: 80,
          blockingIssues: [],
          highPriorityIssues: [],
          quickWins: [],
          affectedRegions: [],
          recommendedChanges: [],
          doctrineChecks: {
            spineDriven: "pass",
            kpiExplainsWhy: "pass",
            evidenceVisible: "pass",
            freshnessVisible: "pass",
            humanControlVisible: "pass",
            agentMachineryHidden: "pass",
          },
        },
      },
    ],
  };
  const save = () => writeFileSync(join(reviewDir, "manifest.json"), JSON.stringify(manifest));
  save();
  return {
    root,
    manifest,
    save,
    options: { screenshotDir, reviewDir, captureReportPath, promptPath, commit: "candidate", now },
  };
}

for (const scenario of [
  "valid",
  "dry-run",
  "legacy",
  "stale",
  "wrong-source",
  "zero-reviews",
  "entry-error",
  "blocking-hidden-by-summary",
  "low-score",
  "bad-average",
  "missing-result",
  "missing-doctrine",
  "duplicate",
  "changed-image",
  "stale-image",
  "changed-prompt",
  "changed-capture",
  "malformed",
]) {
  test(`vision evidence validates ${scenario}`, () => {
    const f = fixture();
    try {
      const { manifest: m, options: o } = f;
      if (scenario === "dry-run") m.dryRun = true;
      if (scenario === "legacy") delete m.schemaVersion;
      if (scenario === "stale")
        m.generatedAt = new Date(now - MAX_EVIDENCE_AGE_MS - 1).toISOString();
      if (scenario === "wrong-source") m.sourceCommit = "old-candidate";
      if (scenario === "zero-reviews") {
        m.totalReviews = 0;
        m.entries = [];
      }
      if (scenario === "entry-error") m.entries[0].error = "review failed";
      if (scenario === "blocking-hidden-by-summary")
        m.entries[0].review.blockingIssues.push({ problem: "unreadable" });
      if (scenario === "low-score") {
        m.entries[0].review.overallScore = 50;
        m.averageScore = 50;
      }
      if (scenario === "bad-average") m.averageScore = 100;
      if (scenario === "missing-result") delete m.entries[0].review;
      if (scenario === "missing-doctrine") delete m.entries[0].review.doctrineChecks;
      if (scenario === "duplicate") {
        m.entries.push(m.entries[0]);
        m.totalReviews = 2;
      }
      if (scenario === "changed-image")
        writeFileSync(join(o.screenshotDir, "account-desktop.png"), "different");
      if (scenario === "stale-image")
        utimesSync(join(o.screenshotDir, "account-desktop.png"), new Date(0), new Date(0));
      if (scenario === "changed-prompt") writeFileSync(o.promptPath, "different prompt");
      if (scenario === "changed-capture")
        writeFileSync(o.captureReportPath, JSON.stringify({ ...report(), changed: true }));
      f.save();
      if (scenario === "malformed") writeFileSync(join(o.reviewDir, "manifest.json"), "{");
      assert.equal(checkVisionManifest(o).ok, scenario === "valid");
    } finally {
      rmSync(f.root, { recursive: true, force: true });
    }
  });
}

for (const useSymlink of [false, true]) {
  test(`actual check-only CLI ${useSymlink ? "through a symlink " : ""}writes incomplete readiness and exits nonzero without running any suite or model`, () => {
    const f = fixture();
    try {
      const visual = join(f.root, "tests/visual");
      mkdirSync(join(visual, "reports"), { recursive: true });
      mkdirSync(join(visual, "screenshots"));
      for (const file of ["release-gate.mjs", "release-evidence.mjs"])
        copyFileSync(new URL(file, import.meta.url), join(visual, file));
      copyFileSync(f.options.captureReportPath, join(visual, "reports/last-run.json"));
      copyFileSync(
        join(f.options.screenshotDir, "account-desktop.png"),
        join(visual, "screenshots/account-desktop.png")
      );
      const entry = join(visual, "release-gate.mjs");
      const invokedEntry = useSymlink ? join(f.root, "visual-gate-alias.mjs") : entry;
      if (useSymlink) symlinkSync(entry, invokedEntry);
      const child = spawnSync(process.execPath, [invokedEntry, "--check-only", "--skip-vision"], {
        encoding: "utf8",
        timeout: 10000,
        env: { PATH: "" },
      });
      assert.equal(child.status, 2, child.stderr);
      const result = JSON.parse(readFileSync(join(visual, "reports/release-gate.json"), "utf8"));
      assert.equal(result.overall, "incomplete");
      assert.equal(result.ready, false);
    } finally {
      rmSync(f.root, { recursive: true, force: true });
    }
  });
}

test("actual vision runner dry-run emits explicit incomplete provenance and cannot satisfy gate", () => {
  const f = fixture();
  try {
    const root = fileURLToPath(new URL("../../", import.meta.url));
    const child = spawnSync(
      process.execPath,
      [
        "--import",
        "tsx",
        fileURLToPath(new URL("runners/vision-reviewer.ts", import.meta.url)),
        "--dry-run",
        "--screenshots",
        f.options.screenshotDir,
        "--out",
        f.options.reviewDir,
        "--prompt",
        f.options.promptPath,
        "--capture-report",
        f.options.captureReportPath,
      ],
      { cwd: root, encoding: "utf8", timeout: 15000, env: { PATH: process.env.PATH } }
    );
    assert.equal(child.status, 2, child.stderr);
    const manifest = JSON.parse(readFileSync(join(f.options.reviewDir, "manifest.json"), "utf8"));
    assert.equal(manifest.dryRun, true);
    assert.equal(manifest.schemaVersion, 1);
    assert.equal(manifest.entries[0].screenshotSha256, f.manifest.entries[0].screenshotSha256);
    assert.equal(checkVisionManifest(f.options).ok, false);
  } finally {
    rmSync(f.root, { recursive: true, force: true });
  }
});
