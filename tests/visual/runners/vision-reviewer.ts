/**
 * Vision Reviewer — model-agnostic vision-model critique runner.
 *
 * Sends captured screenshots to an OpenAI-compatible vision API along with the
 * SpineWorkspace Workbench review prompt, and returns structured JSON critique.
 *
 * Configuration (env):
 *   VISION_API_BASE_URL  — OpenAI-compatible base URL (default: https://api.openai.com/v1)
 *   VISION_API_KEY        — API key for the vision model
 *   VISION_MODEL          — model name (default: gpt-4.1)
 *   VISION_MAX_IMAGES     — max images per request (default: 4)
 *
 * Usage:
 *   npx tsx tests/visual/runners/vision-reviewer.ts \
 *     --screenshots tests/visual/screenshots \
 *     --prompt tests/visual/prompts/workbench-vision-review.md \
 *     --out tests/visual/reviews
 *
 * The runner writes one JSON review per screenshot and a summary manifest.
 * The release gate reads the manifest to check for unresolved blocking issues.
 */

import { readFileSync, writeFileSync, mkdirSync, readdirSync, existsSync } from "node:fs";
import { join, basename, resolve, extname } from "node:path";

const API_BASE_URL = process.env.VISION_API_BASE_URL || "https://api.openai.com/v1";
const API_KEY = process.env.VISION_API_KEY || "";
const MODEL = process.env.VISION_MODEL || "gpt-4.1";
const MAX_IMAGES = parseInt(process.env.VISION_MAX_IMAGES || "4", 10);

interface CliArgs {
  screenshotsDir: string;
  promptPath: string;
  outDir: string;
  dryRun: boolean;
}

function parseArgs(argv: string[]): CliArgs {
  const args: CliArgs = {
    screenshotsDir: "tests/visual/screenshots",
    promptPath: "tests/visual/prompts/workbench-vision-review.md",
    outDir: "tests/visual/reviews",
    dryRun: false,
  };
  for (let i = 0; i < argv.length; i++) {
    switch (argv[i]) {
      case "--screenshots":
        args.screenshotsDir = argv[++i];
        break;
      case "--prompt":
        args.promptPath = argv[++i];
        break;
      case "--out":
        args.outDir = argv[++i];
        break;
      case "--dry-run":
        args.dryRun = true;
        break;
    }
  }
  return args;
}

function loadImageAsBase64(filePath: string): string {
  const buf = readFileSync(filePath);
  return buf.toString("base64");
}

function imageMimeType(ext: string): string {
  switch (ext.toLowerCase()) {
    case ".png":
      return "image/png";
    case ".jpg":
    case ".jpeg":
      return "image/jpeg";
    case ".webp":
      return "image/webp";
    default:
      return "image/png";
  }
}

interface VisionReviewResult {
  screen: string;
  overallScore: number;
  blockingIssues: unknown[];
  highPriorityIssues: unknown[];
  quickWins: unknown[];
  doctrineChecks: Record<string, string>;
  affectedRegions: string[];
  recommendedChanges: string[];
}

interface ReviewManifestEntry {
  screenshot: string;
  review: VisionReviewResult;
  hasBlockingIssues: boolean;
  error?: string;
}

interface ReviewManifest {
  model: string;
  generatedAt: string;
  totalReviews: number;
  reviewsWithBlockingIssues: number;
  averageScore: number;
  entries: ReviewManifestEntry[];
}

async function reviewScreenshot(
  screenshotPath: string,
  promptText: string,
  dryRun: boolean,
): Promise<VisionReviewResult> {
  const screenName = basename(screenshotPath, extname(screenshotPath));

  if (dryRun || !API_KEY) {
    return {
      screen: screenName,
      overallScore: -1,
      blockingIssues: [],
      highPriorityIssues: [],
      quickWins: [],
      doctrineChecks: {
        spineDriven: "partial",
        kpiExplainsWhy: "partial",
        evidenceVisible: "partial",
        freshnessVisible: "partial",
        humanControlVisible: "partial",
        agentMachineryHidden: "partial",
      },
      affectedRegions: [],
      recommendedChanges: [],
    };
  }

  const base64 = loadImageAsBase64(screenshotPath);
  const mimeType = imageMimeType(extname(screenshotPath));

  const body = {
    model: MODEL,
    messages: [
      {
        role: "user",
        content: [
          { type: "text", text: promptText },
          {
            type: "image_url",
            image_url: { url: `data:${mimeType};base64,${base64}` },
          },
        ],
      },
    ],
    response_format: { type: "json_object" },
    max_tokens: 2000,
  };

  const resp = await fetch(`${API_BASE_URL}/chat/completions`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${API_KEY}`,
    },
    body: JSON.stringify(body),
  });

  if (!resp.ok) {
    const text = await resp.text();
    throw new Error(`Vision API ${resp.status}: ${text}`);
  }

  const data = (await resp.json()) as {
    choices: { message: { content: string } }[];
  };
  const content = data.choices[0]?.message?.content;
  if (!content) throw new Error("Vision API returned empty content");

  return JSON.parse(content) as VisionReviewResult;
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  const screenshotsDir = resolve(args.screenshotsDir);
  const promptPath = resolve(args.promptPath);
  const outDir = resolve(args.outDir);

  if (!existsSync(screenshotsDir)) {
    console.error(`Screenshots directory not found: ${screenshotsDir}`);
    console.error("Run the visual-contract Playwright suite first to capture screenshots.");
    process.exit(1);
  }

  const promptText = readFileSync(promptPath, "utf-8");
  mkdirSync(outDir, { recursive: true });

  const screenshots = readdirSync(screenshotsDir)
    .filter((f) => /\.(png|jpg|jpeg|webp)$/i.test(f))
    .sort();

  if (screenshots.length === 0) {
    console.error(`No screenshots found in ${screenshotsDir}`);
    process.exit(1);
  }

  console.log(`Vision reviewer — model: ${MODEL}`);
  console.log(`Screenshots: ${screenshots.length}`);
  console.log(`Output: ${outDir}`);
  if (!API_KEY) {
    console.warn("VISION_API_KEY not set — running in dry-run mode (no API calls).");
  }

  const entries: ReviewManifestEntry[] = [];
  let totalScore = 0;

  for (const screenshot of screenshots) {
    const screenshotPath = join(screenshotsDir, screenshot);
    const screenName = basename(screenshot, extname(screenshot));
    console.log(`  Reviewing: ${screenshot}`);

    try {
      const review = await reviewScreenshot(screenshotPath, promptText, args.dryRun);
      const reviewPath = join(outDir, `${screenName}.json`);
      writeFileSync(reviewPath, JSON.stringify(review, null, 2));

      const hasBlocking =
        Array.isArray(review.blockingIssues) && review.blockingIssues.length > 0;
      if (review.overallScore >= 0) totalScore += review.overallScore;

      entries.push({
        screenshot,
        review,
        hasBlockingIssues: hasBlocking,
      });

      console.log(
        `    score: ${review.overallScore}, blocking: ${review.blockingIssues.length}`,
      );
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      console.error(`    ERROR: ${message}`);
      entries.push({
        screenshot,
        review: {
          screen: screenName,
          overallScore: -1,
          blockingIssues: [],
          highPriorityIssues: [],
          quickWins: [],
          doctrineChecks: {},
          affectedRegions: [],
          recommendedChanges: [],
        },
        hasBlockingIssues: true,
        error: message,
      });
    }
  }

  const validScores = entries.filter((e) => e.review.overallScore >= 0);
  const manifest: ReviewManifest = {
    model: MODEL,
    generatedAt: new Date().toISOString(),
    totalReviews: entries.length,
    reviewsWithBlockingIssues: entries.filter((e) => e.hasBlockingIssues).length,
    averageScore:
      validScores.length > 0
        ? Math.round(totalScore / validScores.length)
        : -1,
    entries,
  };

  writeFileSync(join(outDir, "manifest.json"), JSON.stringify(manifest, null, 2));
  console.log(`\nManifest: ${join(outDir, "manifest.json")}`);
  console.log(
    `Blocking: ${manifest.reviewsWithBlockingIssues}/${manifest.totalReviews}`,
  );
  if (manifest.averageScore >= 0) {
    console.log(`Average score: ${manifest.averageScore}`);
  }

  // Exit non-zero if any blocking issues (release gate failure).
  if (manifest.reviewsWithBlockingIssues > 0) {
    process.exit(2);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
