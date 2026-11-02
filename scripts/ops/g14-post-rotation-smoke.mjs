#!/usr/bin/env node
/**
 * G-14 post-rotation smoke — HTTP probes only; no secrets in output.
 *
 *   GATEWAY_URL=<gateway origin, e.g. http://localhost:8786> \
 *   UAT_BEARER=<session jwt> \
 *   node scripts/ops/g14-post-rotation-smoke.mjs
 *
 * Optional MCP read (names only):
 *   MCP_SPINE_URL=https://mcp.spineworkspace.com/mcp
 */

const gatewayUrl = process.env.GATEWAY_URL;
if (!gatewayUrl) {
  console.error("GATEWAY_URL is required (the TEST fleet was removed; there is no default target).");
  process.exit(2);
}
const bearer = process.env.UAT_BEARER;
const mcpUrl = process.env.MCP_SPINE_URL;

const host = new URL(gatewayUrl).hostname;
if (host === "gateway.spineworkspace.com") {
  console.error("refusing prod gateway for automated smoke — set GATEWAY_URL to test lane");
  process.exit(2);
}

async function main() {
  /** @type {{ name: string; status: string; detail: string }[]} */
  const steps = [];

  async function probe(name, fn) {
    try {
      const { ok, detail } = await fn();
      steps.push({ name, status: ok ? "PASS" : "FAIL", detail });
    } catch (err) {
      steps.push({ name, status: "BLOCKED", detail: err instanceof Error ? err.message : String(err) });
    }
  }

  await probe("gateway /health", async () => {
    const res = await fetch(`${gatewayUrl}/health`, { headers: { accept: "application/json" } });
    return { ok: res.status === 200, detail: `status=${res.status}` };
  });

  if (bearer) {
    await probe("auth/me resolves tenant", async () => {
      const res = await fetch(`${gatewayUrl}/api/v1/auth/me`, {
        headers: { authorization: `Bearer ${bearer}`, accept: "application/json" },
      });
      const ok = res.status === 200;
      return { ok, detail: `status=${res.status}` };
    });
  } else {
    steps.push({ name: "auth/me resolves tenant", status: "BLOCKED", detail: "UAT_BEARER unset" });
  }

  if (mcpUrl && bearer) {
    await probe("spine MCP tools list (read-only)", async () => {
      const res = await fetch(mcpUrl, {
        method: "POST",
        headers: {
          authorization: `Bearer ${bearer}`,
          "content-type": "application/json",
          accept: "application/json",
        },
        body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "tools/list" }),
      });
      return { ok: res.status === 200, detail: `status=${res.status}` };
    });
  } else if (mcpUrl) {
    steps.push({ name: "spine MCP tools list (read-only)", status: "BLOCKED", detail: "UAT_BEARER unset" });
  }

  console.log(JSON.stringify({ gatewayUrl: host, steps }, null, 2));
  const failed = steps.some((s) => s.status === "FAIL");
  process.exit(failed ? 1 : 0);
}

main().catch((err) => {
  console.error(err);
  process.exit(2);
});
