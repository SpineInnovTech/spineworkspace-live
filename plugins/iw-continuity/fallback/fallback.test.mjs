import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { chmodSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

const SCRIPT = join(dirname(fileURLToPath(import.meta.url)), "claude-on-openrouter.sh");

/** A stand-in `claude` that prints the provider settings and arguments it received. */
function fakeClaude() {
  const dir = mkdtempSync(join(tmpdir(), "iw-fallback-"));
  const bin = join(dir, "claude");
  writeFileSync(
    bin,
    '#!/usr/bin/env bash\nprintf "BASE=%s\\nTOKEN=%s\\nAPIKEY=[%s]\\nCCR=[%s]\\nARGS=%s\\n" "$ANTHROPIC_BASE_URL" "$ANTHROPIC_AUTH_TOKEN" "$ANTHROPIC_API_KEY" "${CLAUDE_CODE_USE_CCR_V2:-}" "$*"\n'
  );
  chmodSync(bin, 0o755);
  return bin;
}

function run(env, args = []) {
  return spawnSync("bash", [SCRIPT, ...args], {
    env: { PATH: process.env.PATH, IW_CLAUDE_BIN: fakeClaude(), ...env },
    encoding: "utf8",
  });
}

test("routes Claude Code to OpenRouter and keeps the session arguments", () => {
  const result = run({ OPENROUTER_API_KEY: "sk-or-test", CLAUDE_CODE_USE_CCR_V2: "1", ANTHROPIC_API_KEY: "sk-ant-x" }, [
    "--resume",
    "53717c7c-97c1-4b15-ac0d-a2af3a02ab68",
  ]);
  assert.equal(result.status, 0, result.stderr);
  assert.match(result.stdout, /^BASE=https:\/\/openrouter\.ai\/api$/m);
  assert.match(result.stdout, /^TOKEN=sk-or-test$/m);
  assert.match(result.stdout, /^APIKEY=\[\]$/m, "an Anthropic key must not leak to OpenRouter");
  assert.match(result.stdout, /^CCR=\[\]$/m, "cloud routing must be switched off for the run");
  assert.match(
    result.stdout,
    /^ARGS=--model nvidia\/nemotron-3-ultra-550b-a55b:free --resume 53717c7c-97c1-4b15-ac0d-a2af3a02ab68$/m
  );
});

test("IW_FALLBACK_MODEL picks the model", () => {
  const result = run({ OPENROUTER_API_KEY: "k", IW_FALLBACK_MODEL: "anthropic/claude-sonnet-5.5" }, ["--continue"]);
  assert.equal(result.status, 0, result.stderr);
  assert.match(result.stdout, /^ARGS=--model anthropic\/claude-sonnet-5\.5 --continue$/m);
});

test("refuses to run without an OpenRouter key", () => {
  const result = run({}, ["--continue"]);
  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /OPENROUTER_API_KEY is not set/);
  assert.equal(result.stdout, "");
});
