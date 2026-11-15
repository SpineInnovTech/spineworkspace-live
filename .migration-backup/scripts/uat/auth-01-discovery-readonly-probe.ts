#!/usr/bin/env tsx
/**
 * AUTH-01 Flow D probe — workspace discovery is read-only (no connector execution hop).
 *
 *   UAT_BEARER=<jwt> pnpm exec tsx scripts/uat/auth-01-discovery-readonly-probe.ts \
 *     --gateway-url <gateway origin, e.g. http://localhost:8786>
 *
 * Refuses prod hosts. Never prints token values.
 */

const argv = process.argv.slice(2);
const opt = (name: string) => {
  const i = argv.indexOf(`--${name}`);
  return i >= 0 ? argv[i + 1] : argv.find((a) => a.startsWith(`--${name}=`))?.split("=").slice(1).join("=");
};

const gatewayUrl = opt("gateway-url");
if (!gatewayUrl) throw new Error("--gateway-url required");

const host = new URL(gatewayUrl).hostname;
if (host === "gateway.spineworkspace.com" || host === "auth.spineworkspace.com") {
  throw new Error("refusing: prod gateway — AUTH-01 probe is test-lane only");
}

const bearer = process.env.UAT_BEARER;
const headers: Record<string, string> = { accept: "application/json" };
if (bearer) headers.authorization = `Bearer ${bearer}`;

type Step = { name: string; status: "PASS" | "FAIL" | "BLOCKED"; detail: string };

async function step(name: string, fn: () => Promise<{ ok: boolean; detail: string }>): Promise<Step> {
  try {
    const { ok, detail } = await fn();
    return { name, status: ok ? "PASS" : "FAIL", detail };
  } catch (err) {
    return { name, status: "BLOCKED", detail: err instanceof Error ? err.message : String(err) };
  }
}

async function main() {
  const steps: Step[] = [];

  steps.push(
    await step("discovery GET without auth is rejected or degraded", async () => {
      const res = await fetch(`${gatewayUrl}/api/v1/workspace/discovery`, { headers: { accept: "application/json" } });
      const ok = res.status === 401 || res.status === 403;
      return { ok, detail: `status=${res.status}` };
    })
  );

  if (bearer) {
    steps.push(
      await step("discovery with JWT returns JSON without execution side effects", async () => {
        const res = await fetch(`${gatewayUrl}/api/v1/workspace/discovery`, { headers });
        const text = await res.text();
        const ok = res.status === 200 && !/execute|hermes|invoke/i.test(text);
        return { ok, detail: `status=${res.status} bodyBytes=${text.length}` };
      })
    );
  } else {
    steps.push({
      name: "discovery with JWT returns JSON without execution side effects",
      status: "BLOCKED",
      detail: "UAT_BEARER not set — skip authenticated discovery probe",
    });
  }

  console.log(JSON.stringify({ gatewayUrl: host, auth: bearer ? "bearer" : "none", steps }, null, 2));
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
