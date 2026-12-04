import assert from "node:assert/strict";
import { spawn, spawnSync } from "node:child_process";
import { chmodSync, mkdtempSync, writeFileSync } from "node:fs";
import { createServer } from "node:http";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

import { messageFor } from "../hooks/on-stop-failure.mjs";
import { assignments, DEFAULT_MODEL, FREE_MODEL, PAID_TIERS, pickModel } from "../scripts/pick-model.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const BIN = join(ROOT, "scripts", "claude-on-openrouter");
const OLD_PATH = join(ROOT, "..", "iw-continuity", "fallback", "claude-on-openrouter.sh");
const SESSION = "53717c7c-97c1-4b15-ac0d-a2af3a02ab68";

const credits = (total, used) => async () =>
  new Response(JSON.stringify({ data: { total_credits: total, total_usage: used } }), { status: 200 });

test("pickModel: IW_MODEL wins; the tiers still follow the account's credits", async () => {
  const picked = await pickModel({ IW_MODEL: "openrouter/pareto-code", OPENROUTER_API_KEY: "k" }, credits(10, 0));
  assert.equal(picked.model, "openrouter/pareto-code");
  assert.deepEqual(picked.tiers, PAID_TIERS);
  const legacy = await pickModel({ IW_FALLBACK_MODEL: "openrouter/auto", OPENROUTER_API_KEY: "k" }, credits(10, 0));
  assert.equal(legacy.model, "openrouter/auto");
});

test("pickModel: a paid choice on an account with no credits is allowed but warned", async () => {
  const picked = await pickModel({ IW_MODEL: "openrouter/pareto-code", OPENROUTER_API_KEY: "k" }, credits(0, 0));
  assert.equal(picked.model, "openrouter/pareto-code");
  assert.match(picked.notice, /answer 402/);
  const free = await pickModel({ IW_MODEL: "google/gemma-4-31b-it:free", OPENROUTER_API_KEY: "k" }, credits(0, 0));
  assert.doesNotMatch(free.notice, /402/);
});

test("no Claude model anywhere: every tier and the subagent model point at OpenRouter choices", async () => {
  const lines = assignments(await pickModel({ OPENROUTER_API_KEY: "k" }, credits(10, 0)));
  const env = Object.fromEntries(lines.map((line) => [line.slice(0, line.indexOf("=")), line.slice(line.indexOf("=") + 1)]));
  assert.equal(env.IW_MAIN_MODEL, "openrouter/auto-code");
  assert.equal(env.ANTHROPIC_MODEL, "openrouter/auto-code");
  assert.equal(env.CLAUDE_CODE_SUBAGENT_MODEL, "openrouter/auto-code");
  assert.equal(env.ANTHROPIC_DEFAULT_OPUS_MODEL, "openrouter/auto-code");
  assert.equal(env.ANTHROPIC_DEFAULT_SONNET_MODEL, "openrouter/pareto-code");
  assert.equal(env.ANTHROPIC_DEFAULT_HAIKU_MODEL, "deepseek/deepseek-v4.1-flash-1017");
  assert.equal(env.ANTHROPIC_DEFAULT_FABLE_MODEL, "openrouter/free");
  assert.equal(env.ANTHROPIC_SMALL_FAST_MODEL, "deepseek/deepseek-v4.1-flash-1017");
  assert.equal(env.ANTHROPIC_DEFAULT_SONNET_MODEL_NAME, "Pareto Code (OpenRouter router)");
  for (const [key, value] of Object.entries(env)) {
    if (key.endsWith("_MODEL")) assert.doesNotMatch(value, /anthropic\/|claude/i, `${key} must not be a Claude model`);
  }
  const noCredits = assignments(await pickModel({ OPENROUTER_API_KEY: "k" }, credits(0, 0)));
  for (const line of noCredits.filter((l) => /_MODEL=/.test(l))) assert.match(line, /=openrouter\/free$/);
});

test("pickModel: no credits means the free router, and says why", async () => {
  const picked = await pickModel({ OPENROUTER_API_KEY: "k" }, credits(0, 0));
  assert.equal(picked.model, FREE_MODEL);
  assert.match(picked.notice, /no credits/);
});

/** Answers /v1/credits with the given totals and /v1/key with the given free-request allowance. */
const account = (total, used, freeRemaining) => async (url) => {
  const body = String(url).endsWith("/v1/key")
    ? { data: { free_model_daily_requests: { used: 50 - freeRemaining, limit: 50, remaining: freeRemaining } } }
    : { data: { total_credits: total, total_usage: used } };
  return new Response(JSON.stringify(body), { status: 200 });
};

test("pickModel: on the free router it reports today's free requests left", async () => {
  const picked = await pickModel({ OPENROUTER_API_KEY: "k" }, account(0, 0, 37));
  assert.equal(picked.model, FREE_MODEL);
  assert.match(picked.notice, /37 of 50 free requests left today/);
});

test("pickModel: no credits and no free requests left means no model, with the reason", async () => {
  const picked = await pickModel({ OPENROUTER_API_KEY: "k" }, account(0, 0, 0));
  assert.equal(picked.model, null);
  assert.match(picked.notice, /used up \(50\/50; they reset at 00:00 UTC\)/);
});

test("pickModel: credits left means Auto Code", async () => {
  const picked = await pickModel({ OPENROUTER_API_KEY: "k" }, credits(10, 2.5));
  assert.equal(picked.model, DEFAULT_MODEL);
  assert.equal(DEFAULT_MODEL, "openrouter/auto-code");
  assert.match(picked.notice, /\$7\.50/);
});

test("pickModel: a failed credit check keeps the default and says so", async () => {
  const picked = await pickModel({ OPENROUTER_API_KEY: "k" }, async () => new Response("no", { status: 401 }));
  assert.equal(picked.model, DEFAULT_MODEL);
  assert.match(picked.notice, /HTTP 401.*IW_MODEL=openrouter\/free/);
});

test("hook message: only usage-limit and billing failures get one", () => {
  const message = messageFor({ error: "rate_limit", session_id: SESSION, cwd: "/work/it's here" }, "/plugins/iw-fallback");
  assert.match(message, /Claude stopped \(rate_limit\)/);
  assert.match(message, /cd '\/work\/it'\\''s here' && '\/plugins\/iw-fallback\/scripts\/claude-on-openrouter' --resume '53717c7c/);
  assert.ok(messageFor({ error: "billing_error", session_id: SESSION }, "/p"));
  for (const error of ["overloaded", "server_error", "invalid_request", undefined]) {
    assert.equal(messageFor({ error, session_id: SESSION }, "/p"), null);
  }
});

test("hook script: prints a systemMessage for rate_limit and nothing otherwise", () => {
  const run = (event) =>
    spawnSync(process.execPath, [join(ROOT, "hooks", "on-stop-failure.mjs")], {
      input: JSON.stringify(event),
      env: { PATH: process.env.PATH, CLAUDE_PLUGIN_ROOT: ROOT },
      encoding: "utf8",
    });
  const hit = run({ hook_event_name: "StopFailure", error: "rate_limit", session_id: SESSION, cwd: "/w" });
  assert.equal(hit.status, 0);
  assert.match(JSON.parse(hit.stdout).systemMessage, new RegExp(`--resume '${SESSION}'`));
  const miss = run({ hook_event_name: "StopFailure", error: "server_error", session_id: SESSION });
  assert.equal(miss.status, 0);
  assert.equal(miss.stdout, "");
});

/** A stand-in `claude` that prints the provider settings and arguments it received. */
function fakeClaude() {
  const bin = join(mkdtempSync(join(tmpdir(), "iw-fallback-")), "claude");
  writeFileSync(
    bin,
    '#!/usr/bin/env bash\nprintf "BASE=%s\\nTOKEN=%s\\nAPIKEY=[%s]\\nCCR=[%s]\\nARGS=%s\\nSONNET=%s\\nSONNET_NAME=%s\\nHAIKU=%s\\nSUBAGENT=%s\\n" "$ANTHROPIC_BASE_URL" "$ANTHROPIC_AUTH_TOKEN" "$ANTHROPIC_API_KEY" "${CLAUDE_CODE_USE_CCR_V2:-}" "$*" "$ANTHROPIC_DEFAULT_SONNET_MODEL" "$ANTHROPIC_DEFAULT_SONNET_MODEL_NAME" "$ANTHROPIC_DEFAULT_HAIKU_MODEL" "$CLAUDE_CODE_SUBAGENT_MODEL"\n'
  );
  chmodSync(bin, 0o755);
  return bin;
}

async function creditsServer(total, used, freeRemaining = null) {
  const hits = [];
  const server = createServer((req, res) => {
    hits.push(`${req.method} ${req.url} ${req.headers.authorization}`);
    res.writeHead(200, { "Content-Type": "application/json" });
    const quota = freeRemaining === null ? {} : { free_model_daily_requests: { limit: 50, remaining: freeRemaining } };
    res.end(JSON.stringify({ data: req.url.endsWith("/v1/key") ? quota : { total_credits: total, total_usage: used } }));
  });
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  return { server, hits, base: `http://127.0.0.1:${server.address().port}/api` };
}

function runBin(path, env, args) {
  const child = spawn("bash", [path, ...args], {
    env: { PATH: process.env.PATH, IW_CLAUDE_BIN: fakeClaude(), NO_PROXY: "127.0.0.1", no_proxy: "127.0.0.1", ...env },
  });
  let stdout = "";
  let stderr = "";
  child.stdout.on("data", (c) => (stdout += c));
  child.stderr.on("data", (c) => (stderr += c));
  return new Promise((resolve) => child.on("close", (status) => resolve({ status, stdout, stderr })));
}

test("bin: an account with no credits resumes on the free router, through the configured base", async (t) => {
  const { server, hits, base } = await creditsServer(0, 0);
  t.after(() => server.close());
  const result = await runBin(BIN, { OPENROUTER_API_KEY: "sk-or-test", IW_OPENROUTER_API_BASE: base, CLAUDE_CODE_USE_CCR_V2: "1", ANTHROPIC_API_KEY: "sk-ant-x" }, ["--resume", SESSION]);
  assert.equal(result.status, 0, result.stderr);
  assert.deepEqual(hits, ["GET /api/v1/credits Bearer sk-or-test", "GET /api/v1/key Bearer sk-or-test"]);
  assert.match(result.stderr, /\[iw-fallback\] .*no credits/);
  assert.match(result.stdout, new RegExp(`^BASE=${base}$`, "m"));
  assert.match(result.stdout, /^TOKEN=sk-or-test$/m);
  assert.match(result.stdout, /^APIKEY=\[\]$/m, "an Anthropic key must not reach OpenRouter");
  assert.match(result.stdout, /^CCR=\[\]$/m, "cloud routing must be off for the run");
  assert.match(result.stdout, new RegExp(`^ARGS=--model openrouter/free --resume ${SESSION}$`, "m"));
});

test("bin: with credits it uses Auto Code and routes every tier; IW_MODEL picks the main model", async (t) => {
  const { server, hits, base } = await creditsServer(20, 1);
  t.after(() => server.close());
  const auto = await runBin(BIN, { OPENROUTER_API_KEY: "k", IW_OPENROUTER_API_BASE: base }, ["--continue"]);
  assert.equal(auto.status, 0, auto.stderr);
  assert.match(auto.stdout, /^ARGS=--model openrouter\/auto-code --continue$/m);
  assert.match(auto.stdout, /^SONNET=openrouter\/pareto-code$/m);
  assert.match(auto.stdout, /^SONNET_NAME=Pareto Code \(OpenRouter router\)$/m);
  assert.match(auto.stdout, /^HAIKU=deepseek\/deepseek-v4\.1-flash-1017$/m);
  assert.match(auto.stdout, /^SUBAGENT=openrouter\/auto-code$/m);
  const forced = await runBin(BIN, { OPENROUTER_API_KEY: "k", IW_OPENROUTER_API_BASE: base, IW_MODEL: "deepseek/deepseek-v4.1-flash-1017" }, ["--continue"]);
  assert.match(forced.stdout, /^ARGS=--model deepseek\/deepseek-v4\.1-flash-1017 --continue$/m);
  assert.match(forced.stdout, /^SUBAGENT=deepseek\/deepseek-v4\.1-flash-1017$/m);
  assert.ok(hits.length >= 2);
});

test("bin: stops before starting Claude Code when no credits and no free requests are left", async (t) => {
  const { server, base } = await creditsServer(0, 0, 0);
  t.after(() => server.close());
  const result = await runBin(BIN, { OPENROUTER_API_KEY: "k", IW_OPENROUTER_API_BASE: base }, ["--continue"]);
  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /free-model requests are used up/);
  assert.equal(result.stdout, "", "Claude Code must not be started");
});

test("bin: IW_MODEL=ask offers a menu, and any typed model id is accepted", async (t) => {
  const { server, base } = await creditsServer(20, 1);
  t.after(() => server.close());
  const dir = mkdtempSync(join(tmpdir(), "iw-ask-"));
  for (const [answer, expected] of [["2", "openrouter/pareto-code"], ["", "openrouter/auto-code"], ["x-ai/grok-4.7", "x-ai/grok-4.7"]]) {
    const tty = join(dir, `answer-${expected.replace(/\W/g, "_")}`);
    writeFileSync(tty, `${answer}\n`);
    const result = await runBin(BIN, { OPENROUTER_API_KEY: "k", IW_OPENROUTER_API_BASE: base, IW_MODEL: "ask", IW_TTY: tty }, []);
    assert.equal(result.status, 0, result.stderr);
    assert.match(result.stderr, /Model for this session:/);
    assert.match(result.stdout, new RegExp(`^ARGS=--model ${expected.replace(/[./]/g, "\\$&")}$`, "m"));
  }
});

test("bin: refuses to run without an OpenRouter key", async () => {
  const result = await runBin(BIN, {}, ["--continue"]);
  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /OPENROUTER_API_KEY is not set/);
  assert.equal(result.stdout, "");
});

test("the old iw-continuity path also works from installed plugins, and says what is missing otherwise", async () => {
  const cache = join(mkdtempSync(join(tmpdir(), "iw-cache-")), "spine-network");
  const continuity = join(cache, "iw-continuity", "0.1.1", "fallback");
  spawnSync("mkdir", ["-p", continuity, join(cache, "iw-fallback", "0.1.0")]);
  spawnSync("cp", [OLD_PATH, continuity]);
  spawnSync("cp", ["-r", join(ROOT, "scripts"), join(cache, "iw-fallback", "0.1.0")]);
  const shim = join(continuity, "claude-on-openrouter.sh");
  const ok = await runBin(shim, { OPENROUTER_API_KEY: "k", IW_MODEL: "openrouter/free", IW_OPENROUTER_API_BASE: "http://127.0.0.1:9" }, ["--continue"]);
  assert.equal(ok.status, 0, ok.stderr);
  assert.match(ok.stdout, /^ARGS=--model openrouter\/free --continue$/m);
  spawnSync("rm", ["-rf", join(cache, "iw-fallback")]);
  const missing = await runBin(shim, { OPENROUTER_API_KEY: "k" }, ["--continue"]);
  assert.equal(missing.status, 1);
  assert.match(missing.stderr, /claude plugin install iw-fallback@spine-network/);
});

test("the old iw-continuity path forwards to this command", async () => {
  const result = await runBin(OLD_PATH, { OPENROUTER_API_KEY: "k", IW_FALLBACK_MODEL: "openrouter/pareto-code" }, ["--continue"]);
  assert.equal(result.status, 0, result.stderr);
  assert.match(result.stdout, /^ARGS=--model openrouter\/pareto-code --continue$/m);
});

test("no plugin in this marketplace has a top-level bin/ (claude.ai and Cowork refuse such plugins)", async () => {
  const { existsSync, readFileSync } = await import("node:fs");
  const repo = join(ROOT, "..", "..");
  const marketplace = JSON.parse(readFileSync(join(repo, ".claude-plugin", "marketplace.json"), "utf8"));
  for (const plugin of marketplace.plugins) {
    const dir = join(repo, plugin.source);
    assert.ok(existsSync(dir), `${plugin.name}: source ${plugin.source} missing`);
    assert.equal(existsSync(join(dir, "bin")), false, `${plugin.name}: top-level bin/ blocks installing on claude.ai and Cowork`);
    // Skills-only entries (such as spine-network, "skills": "./") carry no manifest of their own.
    const manifestPath = join(dir, ".claude-plugin", "plugin.json");
    if (!existsSync(manifestPath)) continue;
    const manifest = JSON.parse(readFileSync(manifestPath, "utf8"));
    assert.equal(manifest.version, plugin.version, `${plugin.name}: marketplace and manifest versions differ`);
  }
});
