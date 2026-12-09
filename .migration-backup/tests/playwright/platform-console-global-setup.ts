import { execSync } from "node:child_process";
import path from "node:path";

/** Reload mock-gateway so new console routes are bound (stale :8786 → governance-console 404). */
export default function platformConsoleGlobalSetup() {
  const root = process.cwd();
  execSync("bash .cursor/cloud-agent-start.sh", {
    cwd: root,
    stdio: "inherit",
    env: {
      ...process.env,
      IW_MOCK_GATEWAY_FORCE_RESTART: "1",
      MOCK_GATEWAY_CONSOLE_JWT: "1",
    },
  });
  const probe = path.join(root, "scripts", "probe-mock-governance-console.mjs");
  execSync(`node "${probe}"`, { cwd: root, stdio: "inherit" });
}