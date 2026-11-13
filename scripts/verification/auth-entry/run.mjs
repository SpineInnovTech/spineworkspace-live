/** Local-only auth acceptance. No hosted identity, provider, CI, or production request. */
import { spawn, execFileSync } from "node:child_process";
import {
  createWriteStream,
  mkdirSync,
  cpSync,
  symlinkSync,
  existsSync,
  writeFileSync,
  mkdtempSync,
  rmSync,
  realpathSync,
} from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { tmpdir } from "node:os";
import { createServer } from "node:net";
import { createRequire } from "node:module";
import assert from "node:assert/strict";
import { verificationEnvironment } from "../run-verification.mjs";
const directory = fileURLToPath(new URL(".", import.meta.url)),
  repo = resolve(directory, "../../..");
const marketingEntry = process.argv.includes("--marketing-entry");
if (marketingEntry) {
  throw new Error("The marketing site moved to the surfaces repository. This repo no longer starts it.");
}
const output = process.argv[2]
  ? resolve(process.argv[2])
  : mkdtempSync(join(tmpdir(), "spine-auth-entry-proof-"));
const fixture = realpathSync(mkdtempSync(join(tmpdir(), "spine-auth-entry-")));
mkdirSync(output, { recursive: true });
async function port() {
  const s = createServer();
  await new Promise((r) => s.listen(0, "127.0.0.1", r));
  const p = s.address().port;
  await new Promise((r) => s.close(r));
  return p;
}
const web = `http://localhost:${await port()}`,
  app = `http://localhost:${await port()}`,
  gateway = `http://127.0.0.1:${await port()}`,
  issuer = `https://127.0.0.1:${await port()}/auth`;
const marketing = marketingEntry ? `http://127.0.0.1:${await port()}` : null;
const cert = join(fixture, "certificate.pem"),
  key = join(fixture, "key.pem");
execFileSync(
  "openssl",
  [
    "req",
    "-x509",
    "-newkey",
    "rsa:2048",
    "-nodes",
    "-keyout",
    key,
    "-out",
    cert,
    "-days",
    "1",
    "-subj",
    "/CN=127.0.0.1",
    "-addext",
    "subjectAltName=IP:127.0.0.1",
  ],
  { stdio: "ignore" }
);
const env = verificationEnvironment("candidate-fixtures");
Object.assign(env, {
  PATH: dirname(process.execPath) + ":" + process.env.PATH,
  NODE_EXTRA_CA_CERTS: cert,
  NODE_OPTIONS: `--experimental-sqlite --import=${join(directory, "loopback-only.mjs")}`,
  NEXT_TELEMETRY_DISABLED: "1",
  IW_GATEWAY_URL: gateway,
  NEXT_PUBLIC_IW_API_URL: gateway,
  ONE_ACCESS_LOGIN_URL: web + "/login",
  PLATFORM_CONSOLE_URL: app,
  NEON_AUTH_URL: issuer,
  NEXT_PUBLIC_NEON_AUTH_URL: issuer,
  IW_ONBOARDING_SECRET: "fixture-only-invitation-signing-key",
  FIXTURE_WEB_ORIGIN: web,
  FIXTURE_GATEWAY_ORIGIN: gateway,
  FIXTURE_CERT: cert,
  FIXTURE_CERT_KEY: key,
  ...(marketing
    ? {
        WEB_APP_URL: web,
        NEXT_PUBLIC_WEB_URL: web,
        AUTH_ORIGIN: web,
        NEXT_PUBLIC_AUTH_ORIGIN: web,
        SPINE_WORKSPACE_APEX: marketing,
        NEXT_PUBLIC_SPINE_WORKSPACE_APEX: marketing,
        GATEWAY_URL: gateway,
        NEXT_PUBLIC_GATEWAY_URL: gateway,
      }
    : {}),
});
const children = [];
let browser;
let diagnosticPage;
const proof = {
  fixture: true,
  transport:
    "Actual Web signup/login/BFF and Platform; loopback RSA issuer; actual invitation and first-workspace owner functions with SQLite",
  checks: [],
  pageErrors: [],
  limits: [
    "Hosted Neon email verification/JWT configuration is not exercised.",
    "Other Console owner data intentionally returns unavailable; integration delivery and Work execution are covered separately.",
    marketingEntry
      ? "Actual profile admission is exercised for the selected solution; business profile, provider connection and first-data setup remain unconfigured in this fixture."
      : "This proves Platform identity/organization/tool-onboarding entry; separate solution Workbench profile setup is not exercised. New membership profile remains null.",
  ],
};
function record(value) {
  proof.checks.push(value);
  console.log(JSON.stringify({ check: value }));
}
function start(label, args, cwd) {
  const log = createWriteStream(join(output, label + ".log"));
  const child = spawn(process.execPath, args, { cwd, env, stdio: ["ignore", "pipe", "pipe"] });
  child.stdout.pipe(log);
  child.stderr.pipe(log);
  children.push(child);
  return child;
}
async function ready(url, child) {
  let lastFailure = "no response";
  for (let i = 0; i < 60; i++) {
    if (child.exitCode !== null) throw new Error("Fixture process stopped: " + url);
    try {
      const response = await fetch(url, { signal: AbortSignal.timeout(1500), redirect: "manual" });
      if (response.status < 500) return;
      lastFailure = `HTTP ${response.status}`;
    } catch (error) {
      lastFailure = String(error);
    }
    await new Promise((r) => setTimeout(r, 500));
  }
  throw new Error(`Fixture did not start at ${url}: ${lastFailure}`);
}
async function control(data) {
  const r = await fetch(gateway + "/fixture/control", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(data),
  });
  assert.equal(r.status, 200);
}
async function state() {
  return (await fetch(gateway + "/fixture/state")).json();
}
const handoff = (path) => "/auth/platform?" + new URLSearchParams({ target: "resume", path });
try {
  for (const file of execFileSync(
    "git",
    [
      "ls-files",
      "-z",
      "--cached",
      "--others",
      "--exclude-standard",
      "apps/web",
      "apps/platform",
      ...(marketing ? ["apps/marketing"] : []),
    ],
    { cwd: repo, encoding: "utf8" }
  )
    .split("\0")
    .filter(Boolean)) {
    if (file.split("/").some((p) => p.startsWith(".env")) || !existsSync(join(repo, file)))
      continue;
    mkdirSync(dirname(join(fixture, file)), { recursive: true });
    cpSync(join(repo, file), join(fixture, file));
  }
  for (const file of [
    "package.json",
    "pnpm-workspace.yaml",
    "pnpm-lock.yaml",
    "tsconfig.base.json",
  ])
    cpSync(join(repo, file), join(fixture, file));
  for (const file of [
    "node_modules",
    "packages",
    "apps/web/node_modules",
    "apps/platform/node_modules",
    ...(marketing ? ["apps/marketing/node_modules"] : []),
  ])
    symlinkSync(join(repo, file), join(fixture, file), "dir");
  const owner = start(
    "owners",
    [
      "--experimental-sqlite",
      "--import",
      join(repo, "node_modules/tsx/dist/loader.mjs"),
      join(directory, "test/owners.ts"),
    ],
    repo
  );
  await ready(gateway + "/fixture-ready", owner);
  let ws = start(
    "web",
    [
      join(repo, "apps/web/node_modules/next/dist/bin/next"),
      "dev",
      "--webpack",
      "-p",
      new URL(web).port,
      "-H",
      "127.0.0.1",
    ],
    join(fixture, "apps/web")
  );
  try {
    await ready(web.replace("localhost", "127.0.0.1") + "/signup", ws);
  } catch {
    ws.kill("SIGTERM");
    await new Promise((resolve) => {
      ws.once("exit", resolve);
      setTimeout(resolve, 3000);
    });
    ws = start(
      "web-restart",
      [
        join(repo, "apps/web/node_modules/next/dist/bin/next"),
        "dev",
        "--webpack",
        "-p",
        new URL(web).port,
        "-H",
        "127.0.0.1",
      ],
      join(fixture, "apps/web")
    );
    await ready(web.replace("localhost", "127.0.0.1") + "/signup", ws);
  }
  const ps = start(
    "platform",
    [
      join(repo, "apps/platform/node_modules/next/dist/bin/next"),
      "dev",
      "--webpack",
      "-p",
      new URL(app).port,
      "-H",
      "127.0.0.1",
    ],
    join(fixture, "apps/platform")
  );
  await ready(app.replace("localhost", "127.0.0.1") + "/api/v1/auth/session", ps);
  if (marketing) {
    const args = [
      join(repo, "apps/marketing/node_modules/next/dist/bin/next"),
      "dev",
      "--webpack",
      "-p",
      new URL(marketing).port,
      "-H",
      "127.0.0.1",
    ];
    let ms = start("marketing", args, join(fixture, "apps/marketing"));
    try {
      await ready(marketing, ms);
    } catch {
      ms.kill("SIGTERM");
      await new Promise((resolve) => {
        ms.once("exit", resolve);
        setTimeout(resolve, 3000);
      });
      ms = start("marketing-restart", args, join(fixture, "apps/marketing"));
      await ready(marketing, ms);
    }
  }
  const originProbe = await fetch(web + "/api/auth/session", {
    method: "POST",
    headers: { origin: web, "content-type": "application/json" },
    body: "{}",
  });
  if (originProbe.status !== 400)
    throw new Error("Fixture same-origin admission failed before browser: " + originProbe.status);
  const require = createRequire(join(repo, "package.json")),
    { chromium, expect } = require("@playwright/test");
  browser = await chromium.launch({ channel: "chrome", headless: true });
  const allowed = new Set([
    web,
    app,
    gateway,
    new URL(issuer).origin,
    ...(marketing ? [marketing] : []),
  ]);
  async function context() {
    const c = await browser.newContext({
      ignoreHTTPSErrors: true,
      viewport: { width: 1440, height: 1000 },
    });
    await c.route("**/*", (route) =>
      allowed.has(new URL(route.request().url()).origin) ? route.continue() : route.abort()
    );
    await c.addInitScript(() => {
      window.__authProofMessages = [];
      window.addEventListener("message", (event) => {
        if (event.data?.type === "spine:session-response:v1")
          window.__authProofMessages.push(event.data);
      });
    });
    return c;
  }
  async function pageFor(c) {
    const page = await c.newPage();
    diagnosticPage = page;
    page.setDefaultTimeout(90000);
    page.on("pageerror", (error) => proof.pageErrors.push(error.message));
    return page;
  }
  async function login(page, email) {
    await page.getByLabel("Email", { exact: true }).fill(email);
    await page.getByLabel("Password", { exact: true }).fill("fixture-password-123");
    await page.getByRole("button", { name: "Sign in", exact: true }).click();
  }
  async function invitation(page, next = handoff("/account")) {
    await page.goto(
      web + "/invitations/accept#" + new URLSearchParams({ invitation: "fixture-invitation", next })
    );
    await expect(page.getByRole("heading", { name: "Review your invitation" })).toBeVisible();
    await expect(page.locator('p[role="alert"]')).toContainText("Sign in");
    assert.equal(new URL(page.url()).hash, "");
    await page.getByRole("link", { name: "Sign in with the invited email" }).click();
  }
  // New identity onboarding uses real provisioning owner, then verified Console entry.
  await control({ reset: true });
  let c = await context(),
    page = await pageFor(c);
  if (marketing) {
    await page.goto(marketing);
    await expect(page.locator("main h1")).toHaveCount(1);
    await page
      .getByTestId("header-actions")
      .getByRole("link", { name: "Get started", exact: true })
      .click();
    await page.waitForURL(marketing + "/get-started");
    const choices = page.getByRole("region", { name: "Choose your workspace" });
    await expect(choices.getByRole("link", { name: /Coming soon/ })).toHaveCount(15);
    const entry = choices.getByRole("link", {
      name: /Account Success Available for design partners/,
    });
    const destination = new URL(await entry.getAttribute("href"));
    assert.equal(destination.origin, web);
    assert.equal(destination.pathname, "/signup");
    assert.equal(destination.searchParams.get("next"), "/workspace/work/account-success/dashboard");
    assert.equal(destination.searchParams.get("entry_domain"), "account-success");
    await entry.click();
    await page.waitForURL(destination.href);
    record(
      "Actual public homepage CTA offers one available Account Success entry and fifteen explicit waitlists; signup preserves the registered solution and return path"
    );
  } else {
    await page.goto(web + "/signup?" + new URLSearchParams({ next: handoff("/account") }));
  }
  await page.getByLabel("Name", { exact: true }).fill("Fixture New Person");
  await page.getByLabel("Email", { exact: true }).fill("new@example.test");
  await page.getByLabel("Password", { exact: true }).fill("fixture-password-123");
  await page.getByRole("button", { name: "Create account", exact: true }).click();
  await page.getByLabel("Verification code", { exact: true }).fill("123456");
  await page.getByRole("button", { name: "Verify email and continue" }).click();
  if (marketing) {
    await page.waitForURL((url) => url.origin === web && url.pathname === "/workspace/setup");
    assert.equal(
      new URL(page.url()).searchParams.get("next"),
      "/workspace/work/account-success/dashboard"
    );
    await expect(
      page.getByRole("heading", { name: "Bring your workspace to life", exact: true })
    ).toBeVisible();
    await expect(page.getByRole("navigation", { name: "Workspace setup steps" })).toBeVisible();
    const beforeHandoff = await state();
    assert.deepEqual(
      beforeHandoff.rows.find((row) => row.principal_id === "new-user").work_profile,
      { role: "cs-manager", projectionId: "account-success" }
    );
    await page.screenshot({
      path: join(output, "marketing-signup-onboarding.png"),
      fullPage: true,
    });
    record(
      "Marketing signup creates the real first workspace; actual Gateway profile admission persists only the authorized Account Success preference, and the setup panel retains the requested solution without claiming business profile or source readiness"
    );
    // Separate, existing Console handoff: the marketing CTA itself remains solution-scoped.
    await page.goto(web + handoff("/account"));
  }
  await page.waitForURL(app + "/account");
  await expect(
    page.getByRole("heading", { name: "Personal One Access", exact: true })
  ).toBeVisible();
  let snapshot = await state();
  assert.equal(snapshot.signups, 1);
  assert.equal(snapshot.provisions, 1);
  assert.equal(
    snapshot.rows.filter((r) => r.principal_id === "new-user" && r.status === "active").length,
    1
  );
  const newTenant = snapshot.rows.find((r) => r.principal_id === "new-user").tenant_id;
  await expect(page.getByText(newTenant, { exact: true }).first()).toBeVisible();
  if (!marketing)
    assert.equal(snapshot.rows.find((row) => row.principal_id === "new-user").work_profile, null);
  await page.getByTitle("Integrate", { exact: true }).click();
  await page.waitForURL(app + "/integrate");
  await expect(page.getByRole("heading", { name: "Integrations", exact: true })).toBeVisible();
  record(
    "Actual signup and synthetic email verification create one owner membership via the real first-workspace owner; separate verified Console handoff selects it and enters Integrations without inventing setup readiness"
  );
  await c.close();
  // Existing invitation establishes identity without unrelated organization creation.
  await control({ reset: true });
  c = await context();
  page = await pageFor(c);
  const work = "/intelligence/twin?workId=invitation-work-fixture&planId=xpl_invitation_work";
  await invitation(page, handoff(work));
  await login(page, "invited@example.test");
  await expect(page.getByRole("button", { name: "Accept invitation", exact: true })).toBeVisible();
  snapshot = await state();
  assert.equal(snapshot.provisions, 0);
  assert.equal(snapshot.rows.filter((r) => r.status === "active").length, 0);
  await expect(page.getByText("Invited fixture organization", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Accept invitation", exact: true }).click();
  await page.waitForURL(app + work);
  await expect(page.locator("main")).not.toBeEmpty();
  snapshot = await state();
  assert.equal(snapshot.rows.find((r) => r.principal_id === "invited-user").status, "active");
  assert.equal(snapshot.audits.filter((a) => a.action === "invitation.accepted").length, 1);
  assert.ok(
    !(await c.cookies(web)).some(
      (cookie) => cookie.name === "iw_pending_invitation" && cookie.value
    )
  );
  assert.ok(
    (await c.cookies(web)).some(
      (cookie) => cookie.name === "iw_active_tenant" || cookie.name === "iw_tenant_selection"
    )
  );
  record(
    "Invitation login creates no extra organization; explicit exact review activates invited membership once, then actual Console retains the same Work URL and clears pending invitation"
  );
  await expect(page.locator('iframe[title="Session renewal"]')).toHaveCount(1);
  await page.waitForFunction(() =>
    window.__authProofMessages.some((message) => message.status === "current")
  );
  const beforeRenewal = page.url();
  await control({ lifetime: 1800 });
  await page.evaluate(
    ({ origin }) =>
      document.querySelector('iframe[title="Session renewal"]').contentWindow.postMessage(
        {
          type: "spine:session-request:v1",
          id: "invitation-work-renewal",
          action: "renew",
          scope: {
            userId: "invited-user",
            tenantId: "invited-tenant",
            workspaceId: "invited-workspace",
          },
        },
        origin
      ),
    { origin: web }
  );
  await page.waitForFunction(() =>
    window.__authProofMessages.some(
      (message) => message.id === "invitation-work-renewal" && message.status === "renewed"
    )
  );
  const renewed = await c.request.get(web + "/api/auth/session");
  assert.equal(renewed.status(), 200);
  assert.deepEqual(
    Object.fromEntries(
      Object.entries(await renewed.json()).filter(([key]) =>
        ["userId", "tenantId", "workspaceId"].includes(key)
      )
    ),
    { userId: "invited-user", tenantId: "invited-tenant", workspaceId: "invited-workspace" }
  );
  assert.equal(page.url(), beforeRenewal);
  assert.equal((await state()).provisions, 0);
  record(
    "Actual canonical iframe renews issuer credential with the same current principal, tenant and workspace; mounted Work URL is retained with no provisioning"
  );
  await page.screenshot({ path: join(output, "invitation-console-work.png"), fullPage: true });
  await c.close();
  // Wrong identity can sign out and preserve the private pending invitation.
  await control({ reset: true });
  c = await context();
  page = await pageFor(c);
  await invitation(page);
  await login(page, "other@example.test");
  await expect(page.locator('p[role="alert"]')).toContainText("does not match");
  await page.getByRole("button", { name: "Switch account", exact: true }).click();
  await page.waitForURL(web + "/login?next=%2Finvitations%2Faccept");
  assert.ok((await c.cookies(web)).some((cookie) => cookie.name === "iw_pending_invitation"));
  assert.equal((await state()).signouts, 1);
  await login(page, "invited@example.test");
  await expect(page.getByRole("button", { name: "Accept invitation", exact: true })).toBeVisible();
  record(
    "Wrong verified email cannot accept; Switch account drains app/provider logout and preserves pending invitation through invited-email login"
  );
  // Mutations after review, expired invitations and revoked current membership are explicit.
  await control({ role: "admin" });
  await page.getByRole("button", { name: "Accept invitation", exact: true }).click();
  await expect(page.locator('p[role="alert"]')).toContainText("changed");
  assert.equal((await state()).rows[0].status, "invited");
  await page.getByRole("button", { name: "Review again", exact: true }).click();
  await expect(page.getByText("Membership role: admin")).toBeVisible();
  await control({ denyMembership: true });
  await page.getByRole("button", { name: "Accept invitation", exact: true }).click();
  await expect(page.locator('p[role="alert"]')).toBeVisible();
  assert.ok(page.url().startsWith(web + "/invitations/accept"));
  assert.ok((await c.cookies(web)).some((cookie) => cookie.name === "iw_pending_invitation"));
  await control({ denyMembership: false });
  await page.getByRole("button", { name: "Review again", exact: true }).click();
  await page.getByRole("button", { name: "Continue to workspace", exact: true }).click();
  await page.waitForURL(app + "/account");
  assert.equal((await state()).audits.filter((a) => a.action === "invitation.accepted").length, 1);
  record(
    "Changed role requires a fresh review; acceptance with unavailable current membership stays in recovery, and confirmed retry returns without a second acceptance audit"
  );
  await c.close();
  await control({ reset: true, expired: true });
  c = await context();
  page = await pageFor(c);
  await invitation(page);
  await login(page, "invited@example.test");
  await expect(page.locator('p[role="alert"]')).toContainText("expired");
  await expect(page.getByRole("button", { name: "Accept invitation", exact: true })).toHaveCount(0);
  record("Expired invitation remains denied after valid sign-in");
  await c.close();
  // Expired product credential requires reauthentication while pending return remains.
  await control({ reset: true });
  c = await context();
  page = await pageFor(c);
  await invitation(page, handoff(work));
  await login(page, "invited@example.test");
  await expect(page.getByRole("button", { name: "Accept invitation", exact: true })).toBeVisible();
  await control({ lifetime: -10 });
  const expired = await c.request.get(issuer + "/token");
  const expiredJwt = (await expired.json()).token;
  await c.addCookies([
    { name: "iw_session", value: expiredJwt, url: web, httpOnly: true, sameSite: "Lax" },
  ]);
  await page.reload();
  await expect(page.locator('p[role="alert"]')).toContainText("Sign in");
  await control({ lifetime: 900 });
  await page.getByRole("link", { name: "Sign in with the invited email" }).click();
  await expect(page.getByRole("button", { name: "Accept invitation", exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Accept invitation", exact: true }).click();
  await page.waitForURL(app + work);
  record(
    "Expired product session reauthenticates through the canonical issuer and returns to the same invitation Work without provisioning"
  );
  assert.ok(!/[?&](token|credential|access_token)=/.test(page.url()));
  assert.ok(
    !Object.values(await page.evaluate(() => ({ ...localStorage }))).some(
      (value) => typeof value === "string" && value.startsWith("eyJ")
    )
  );
  assert.equal(proof.pageErrors.length, 0);
  record("No credential in callback/Console URL or browser localStorage; zero browser page errors");
  await c.close();
} catch (error) {
  proof.failure = String(error);
  if (diagnosticPage && !diagnosticPage.isClosed()) {
    await diagnosticPage
      .screenshot({ path: join(output, "failure.png"), fullPage: true })
      .catch(() => {});
    proof.failureText = (
      await diagnosticPage
        .locator("body")
        .innerText()
        .catch(() => "unavailable")
    ).slice(0, 2500);
  }
  process.exitCode = 1;
} finally {
  writeFileSync(join(output, "receipt.json"), JSON.stringify(proof, null, 2) + "\n");
  console.log(JSON.stringify(proof));
  await browser?.close();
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
