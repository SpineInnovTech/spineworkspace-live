#!/usr/bin/env tsx
/**
 * Production Gate A — authenticated API smoke for external user → Account Success projection.
 *
 * Requires an explicit prod ack and a real session JWT (never printed).
 *
 *   UAT_BEARER=<descope session jwt> pnpm exec tsx scripts/uat/prod-gate-a-projection-smoke.ts --confirm-prod
 *
 * Refuses test hosts. Complements dry-run (test-lane only) for prod certification.
 */

const argv = process.argv.slice(2);
if (!argv.includes("--confirm-prod")) {
  console.error("refusing: pass --confirm-prod to hit gateway.spineworkspace.com");
  process.exit(1);
}

const gatewayUrl = "https://gateway.spineworkspace.com";
const token = process.env.UAT_BEARER?.trim();
if (!token) {
  console.error(JSON.stringify({ ok: false, error: "UAT_BEARER required" }));
  process.exit(1);
}

type Verdict = "PASS" | "FAIL" | "BLOCKED";
interface Step {
  step: string;
  method: string;
  path: string;
  http: number | null;
  verdict: Verdict;
  reason: string;
}

const steps: Step[] = [];

async function call(method: string, path: string, body?: unknown) {
  const res = await fetch(new URL(path, gatewayUrl), {
    method,
    headers: {
      "content-type": "application/json",
      authorization: `Bearer ${token}`,
    },
    ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
  });
  const text = await res.text();
  let json: unknown = text.slice(0, 300);
  try {
    json = JSON.parse(text);
  } catch {
    /* keep slice */
  }
  return { status: res.status, json };
}

function record(step: string, method: string, path: string, status: number | null, check: () => [Verdict, string]) {
  const [verdict, reason] = check();
  steps.push({ step, method, path, http: status, verdict, reason });
}

async function main() {
  {
    const p = "/api/v1/auth/me";
    const r = await call("GET", p);
    record("P1. auth/me", "GET", p, r.status, () =>
      r.status === 200 && typeof r.json === "object" && r.json !== null && "tenant_id" in (r.json as object)
        ? ["PASS", `tenant_id=${(r.json as { tenant_id?: string }).tenant_id}`]
        : ["FAIL", `unexpected ${r.status}`]
    );
  }
  {
    const p = "/api/v1/entry";
    const r = await call("GET", p);
    record("P2. entry decision", "GET", p, r.status, () =>
      r.status === 200 &&
      typeof r.json === "object" &&
      r.json !== null &&
      ["onboard", "resume"].includes((r.json as { decision?: string }).decision ?? "")
        ? ["PASS", `decision=${(r.json as { decision?: string }).decision}`]
        : ["FAIL", `unexpected ${r.status}`]
    );
  }
  {
    const p = "/api/v1/projections/profile?view=accounts&projection=account-success";
    const r = await call("GET", p);
    record("P3. Account Success projection profile", "GET", p, r.status, () =>
      r.status === 200 &&
      typeof r.json === "object" &&
      r.json !== null &&
      (r.json as { profile?: { status?: string } }).profile?.status === "configured"
        ? ["PASS", "status=configured"]
        : ["FAIL", `unexpected ${r.status}`]
    );
  }
  {
    const p = "/api/v1/projections/compose/account-success?view=accounts&projection=account-success";
    const r = await call("GET", p);
    record("P4. Account Success compose", "GET", p, r.status, () =>
      r.status === 200 ? ["PASS", "compose 200"] : ["FAIL", `unexpected ${r.status}`]
    );
  }

  const failed = steps.filter((s) => s.verdict === "FAIL").length;
  console.log(
    JSON.stringify(
      {
        gateway: gatewayUrl,
        gate: "A-prod-api",
        projection: "account-success",
        ran_at: new Date().toISOString(),
        summary: { pass: steps.filter((s) => s.verdict === "PASS").length, fail: failed, total: steps.length },
        steps,
      },
      null,
      2
    )
  );
  process.exit(failed > 0 ? 1 : 0);
}

main().catch((err) => {
  console.error(String(err instanceof Error ? err.message : err));
  process.exit(1);
});
