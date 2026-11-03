const BASE = process.env.E2E_BASE || "http://localhost:3000";
const AUTH = (process.env.NEON_AUTH_URL || process.env.NEXT_PUBLIC_NEON_AUTH_URL || "").replace(/\/$/, "");
const EMAIL = process.env.QA_TEST_EMAIL;
const PASSWORD = process.env.QA_TEST_PASSWORD;

function log(step, value) {
  console.log(`[${step}]`, typeof value === "string" ? value : JSON.stringify(value));
}

if (!AUTH || !EMAIL || !PASSWORD) {
  console.error("missing auth config");
  process.exit(2);
}

const signIn = await fetch(`${AUTH}/sign-in/email`, {
  method: "POST",
  headers: { "content-type": "application/json", origin: BASE },
  body: JSON.stringify({ email: EMAIL, password: PASSWORD }),
});
const signInBody = await signIn.json().catch(() => ({}));
const neonCookie = (signIn.headers.getSetCookie?.() ?? []).map((c) => c.split(";")[0]).join("; ");
log("neon-signin", { status: signIn.status, user: signInBody?.user?.email ?? null });
if (!neonCookie) {
  console.error("no neon session cookie", Object.keys(signInBody));
  process.exit(3);
}

const tokenRes = await fetch(`${AUTH}/token`, { headers: { cookie: neonCookie, origin: BASE } });
const tokenBody = await tokenRes.json().catch(() => ({}));
log("neon-jwt", { status: tokenRes.status, parts: String(tokenBody?.token ?? "").split(".").length });
if (!tokenBody?.token) {
  console.error("no jwt");
  process.exit(3);
}

const exchange = await fetch(`${BASE}/api/auth/session`, {
  method: "POST",
  headers: { "content-type": "application/json", origin: BASE },
  body: JSON.stringify({ credential: tokenBody.token }),
});
const exchangeBody = await exchange.json().catch(() => ({}));
const setCookie = exchange.headers.getSetCookie?.() ?? [];
const cookie = setCookie.map((c) => c.split(";")[0]).join("; ");
log("session-exchange", { status: exchange.status, authenticated: exchangeBody.authenticated, cookies: setCookie.length });
if (!cookie) {
  console.error("no session cookie", exchangeBody);
  process.exit(4);
}

const readiness = await fetch(`${BASE}/api/activation/readiness`, { headers: { cookie } });
const body = await readiness.json().catch(() => ({}));
log("readiness", { status: readiness.status, source: body.source });
for (const stage of body.stages ?? []) {
  console.log(`  ${stage.status.padEnd(12)} ${stage.id.padEnd(20)} ${stage.detail}`);
}
log("discoveredSources", (body.discoveredSources ?? []).map((s) => `${s.name}(${s.status})`));
