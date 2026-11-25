#!/usr/bin/env node
/** Fail fast when mock gateway lacks governance-console (Playwright prereq). */
const base = process.env.IW_GATEWAY_URL?.trim() || "http://127.0.0.1:8786";
const res = await fetch(`${base.replace(/\/+$/, "")}/api/v1/governance-console/traces`, {
  headers: { authorization: "Bearer probe" },
});
if (res.status === 404) {
  const body = await res.json().catch(() => ({}));
  if (body?.error === "not_found" && body?.path?.includes("governance-console")) {
    console.error("mock gateway missing governance-console routes; run IW_MOCK_GATEWAY_FORCE_RESTART=1 bash .cursor/cloud-agent-start.sh");
    process.exit(1);
  }
}