/** Existing public browser suites against a disposable local site; no live form/auth calls. */
import { spawn, execFileSync } from "node:child_process";
import {
  createWriteStream,
  cpSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  realpathSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { tmpdir } from "node:os";
import { createServer } from "node:net";
import { createRequire } from "node:module";
import { verificationEnvironment } from "./run-verification.mjs";
const root = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const output = resolve(process.argv[2]);
const fixture = realpathSync(mkdtempSync(join(tmpdir(), "spine-marketing-browser-")));
mkdirSync(output, { recursive: true });
const reservation = createServer();
await new Promise((resolve) => reservation.listen(0, "127.0.0.1", resolve));
const port = reservation.address().port;
await new Promise((resolve) => reservation.close(resolve));
const origin = `http://127.0.0.1:${port}`;
const env = {
  ...verificationEnvironment("candidate-fixtures"),
  PATH: dirname(process.execPath) + ":" + process.env.PATH,
  NODE_OPTIONS: `--import=${join(root, "scripts/verification/auth-entry/loopback-only.mjs")}`,
  NEXT_TELEMETRY_DISABLED: "1",
  MARKETING_BASE_URL: origin,
  PLAYWRIGHT_CHANNEL: "chrome",
  PLAYWRIGHT_JSON_OUTPUT_FILE: join(output, "playwright.json"),
};
const children = [];
function start(name, args, cwd) {
  const log = createWriteStream(join(output, `${name}.log`));
  const child = spawn(process.execPath, args, { cwd, env, stdio: ["ignore", "pipe", "pipe"] });
  child.stdout.pipe(log);
  child.stderr.pipe(log);
  children.push(child);
  return child;
}
try {
  const files = execFileSync(
    "git",
    [
      "ls-files",
      "-z",
      "--cached",
      "--others",
      "--exclude-standard",
      "apps/marketing",
      "apps/web/next.config.mjs",
    ],
    { cwd: root, encoding: "utf8" }
  )
    .split("\0")
    .filter(Boolean);
  for (const file of files) {
    if (file.split("/").some((part) => part.startsWith(".env")) || !existsSync(join(root, file)))
      continue;
    mkdirSync(dirname(join(fixture, file)), { recursive: true });
    cpSync(join(root, file), join(fixture, file));
  }
  for (const file of [
    "package.json",
    "pnpm-lock.yaml",
    "pnpm-workspace.yaml",
    "tsconfig.base.json",
  ])
    cpSync(join(root, file), join(fixture, file));
  for (const file of ["node_modules", "packages", "apps/marketing/node_modules"])
    symlinkSync(join(root, file), join(fixture, file), "dir");
  const site = join(fixture, "apps/marketing");
  // Preserve every existing assertion; add only a local network boundary in this disposable copy.
  for (const file of files.filter((file) => /^apps\/marketing\/tests\/.*\.spec\.ts$/.test(file))) {
    const path = join(fixture, file);
    writeFileSync(
      path,
      `import { test as networkGuardTest } from "@playwright/test";
networkGuardTest.beforeEach(async ({ context }) => {
  await context.route("**/*", route => new URL(route.request().url()).origin === ${JSON.stringify(origin)} ? route.continue() : route.abort());
});\n` + readFileSync(path, "utf8")
    );
  }
  const next = start(
    "marketing",
    [
      join(root, "apps/marketing/node_modules/next/dist/bin/next"),
      "dev",
      "--webpack",
      "-H",
      "127.0.0.1",
      "-p",
      String(port),
    ],
    site
  );
  let started = false;
  for (let i = 0; i < 90; i++) {
    if (next.exitCode !== null) throw new Error("Marketing process stopped");
    try {
      if (
        (await fetch(origin, { redirect: "manual", signal: AbortSignal.timeout(1500) })).status ===
        200
      ) {
        started = true;
        break;
      }
    } catch {}
    await new Promise((resolve) => setTimeout(resolve, 500));
  }
  if (!started) throw new Error("Marketing did not become ready");
  const require = createRequire(join(root, "package.json"));
  const tests = start(
    "tests",
    [
      require.resolve("@playwright/test/cli"),
      "test",
      "--config",
      join(site, "playwright.config.ts"),
      "--reporter=json",
      ...process.argv.slice(3),
    ],
    site
  );
  const exit = await new Promise((resolve, reject) => {
    tests.once("error", reject);
    tests.once("exit", resolve);
  });
  const report = JSON.parse(readFileSync(join(output, "playwright.json"), "utf8"));
  const receipt = {
    fixture: true,
    source: "Existing apps/marketing/tests against isolated actual Next site",
    network:
      "Loopback server; browser blocks external destinations; existing contact mocks remain fixtures",
    exit,
    stats: report.stats,
    errors: report.errors,
  };
  writeFileSync(join(output, "receipt.json"), JSON.stringify(receipt, null, 2) + "\n");
  console.log(JSON.stringify(receipt));
  process.exitCode = exit === 0 ? 0 : 1;
} finally {
  for (const child of children) child.kill("SIGTERM");
  await Promise.all(
    children.map((child) =>
      child.exitCode !== null || child.signalCode !== null
        ? Promise.resolve()
        : new Promise((resolve) => {
            child.once("exit", resolve);
            setTimeout(() => {
              child.kill("SIGKILL");
              resolve();
            }, 5000).unref();
          })
    )
  );
  rmSync(fixture, { recursive: true, force: true });
}
