import { spawnSync } from "node:child_process";
import { closeSync, existsSync, mkdirSync, mkdtempSync, openSync, readdirSync, readFileSync, writeFileSync, writeSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

/** Run every direct apps/* package sequentially, preserving complete output. */
export function typecheckApps({ root, logDir, run = spawnSync, report = console.log }) {
  mkdirSync(logDir, { recursive: true });
  const results = [];
  const apps = readdirSync(join(root, "apps"), { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name)
    .filter((name) => existsSync(join(root, "apps", name, "package.json")))
    .sort();

  for (const app of apps) {
    const cwd = join(root, "apps", app);
    const log = join(logDir, `${app}.log`);
    const fd = openSync(log, "w");
    let status = 1;
    let command = null;
    let reason = null;
    try {
      const pkg = JSON.parse(readFileSync(join(cwd, "package.json"), "utf8"));
      const script = pkg.scripts?.typecheck ? "typecheck" : pkg.scripts?.["type-check"] ? "type-check" : null;
      if (!script) {
        reason = "missing_typecheck_script";
        writeSync(fd, "No typecheck or type-check script. This package was NOT checked.\n");
      } else {
        command = `pnpm run ${script}`;
        report(`Checking apps/${app}; full output: ${log}`);
        const result = run("pnpm", ["run", script], {
          cwd,
          env: { ...process.env, CI: "true", FORCE_COLOR: "0" },
          stdio: ["ignore", fd, fd],
        });
        status = result.status ?? 1;
        if (result.error || result.signal) {
          reason = result.error?.message ?? `terminated by ${result.signal}`;
          writeSync(fd, `${reason}\n`);
        }
      }
    } catch (error) {
      reason = error.message;
      writeSync(fd, `${reason}\n`);
    } finally {
      closeSync(fd);
    }
    results.push({ app: `apps/${app}`, command, status, reason, log });
    report(`${status === 0 ? "PASS" : "FAIL"} apps/${app} (exit ${status})`);
  }

  writeFileSync(join(logDir, "summary.json"), `${JSON.stringify(results, null, 2)}\n`);
  const exitCode = apps.length > 0 && results.every((result) => result.status === 0) ? 0 : 1;
  report(`Checked ${apps.length} app packages. Summary: ${join(logDir, "summary.json")}`);
  return { results, exitCode };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
  const logDir = process.argv[2] ? resolve(process.argv[2]) : mkdtempSync(join(tmpdir(), "iw-apps-typecheck-"));
  process.exitCode = typecheckApps({ root, logDir }).exitCode;
}
