import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

import { decide, parseToolName, toHookOutput } from "../hooks/guard-replit.mjs";
import { loadConfig, normaliseConfig, patternToRegExp } from "../scripts/lib/config.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const HOOK = join(ROOT, "hooks", "guard-replit.mjs");
const CODEGEN = "3f320076-e9eb-4270-adf5-ea042d40fe9f";
const OTHER = "f778856b-d6b6-45fc-99f6-3d8b2f03af95";

const cfg = (extra = {}) => ({ config: normaliseConfig({ repls: [{ replId: CODEGEN, name: "codegen repl" }], publish: "deny", ...extra }) });
const ev = (tool, input = {}) => ({ hook_event_name: "PreToolUse", tool_name: tool, tool_input: input });

test("parseToolName handles connector, CLI and plugin server names", () => {
  assert.deepEqual(parseToolName("mcp__Replit__update_app_using_prompt"), { server: "Replit", tool: "update_app_using_prompt" });
  assert.deepEqual(parseToolName("mcp__claude_ai_Replit__publish_app"), { server: "claude_ai_Replit", tool: "publish_app" });
  assert.deepEqual(parseToolName("mcp__plugin_x_replit__import-claude-design-from-url"), {
    server: "plugin_x_replit",
    tool: "import-claude-design-from-url",
  });
  assert.equal(parseToolName("Bash"), null);
});

test("agent calls: the configured Repl passes, any other Repl is denied", () => {
  for (const server of ["Replit", "claude_ai_Replit", "replit"]) {
    assert.equal(decide(ev(`mcp__${server}__update_app_using_prompt`, { replId: CODEGEN, changeDescription: "x" }), cfg()), null);
    assert.equal(decide(ev(`mcp__${server}__ask_question`, { replId: CODEGEN.toUpperCase() }), cfg()), null);
    const denied = decide(ev(`mcp__${server}__update_app_using_prompt`, { replId: OTHER }), cfg());
    assert.equal(denied.decision, "deny");
    assert.match(denied.reason, /codegen repl/);
    assert.equal(decide(ev(`mcp__${server}__ask_question`, { replId: OTHER }), cfg()).decision, "deny");
  }
});

test("agent calls with no Repl configured ask the user", () => {
  const r = decide(ev("mcp__Replit__update_app_using_prompt", { replId: OTHER }), { config: normaliseConfig({}) });
  assert.equal(r.decision, "ask");
});

test("reads and unknown tools pass through; other servers are ignored", () => {
  for (const tool of ["search_apps", "list_app_files", "read_app_file", "get_publish_status", "submit_feedback"]) {
    assert.equal(decide(ev(`mcp__Replit__${tool}`, { replId: OTHER }), cfg()), null);
  }
  assert.equal(decide(ev("mcp__Lovable__publish_app", {}), cfg()), null);
  assert.equal(decide(ev("Bash", { command: "ls" }), cfg()), null);
});

test("publish follows policy: deny, ask, allow; a broken config asks", () => {
  assert.equal(decide(ev("mcp__Replit__publish_app", { replId: CODEGEN }), cfg()).decision, "deny");
  assert.equal(decide(ev("mcp__Replit__publish_app", { replId: CODEGEN }), cfg({ publish: "ask" })).decision, "ask");
  assert.equal(decide(ev("mcp__Replit__publish_app", { replId: CODEGEN }), cfg({ publish: "allow" })).decision, "allow");
  const broken = decide(ev("mcp__Replit__publish_app", { replId: CODEGEN }), { config: normaliseConfig({ publish: "allow" }), error: "bad json" });
  assert.equal(broken.decision, "ask");
});

test("new Repls and design imports ask by default and can be denied", () => {
  assert.equal(decide(ev("mcp__Replit__create_app_from_prompt", { appDescription: "x", app_stack: "react_website" }), cfg()).decision, "ask");
  assert.equal(decide(ev("mcp__Replit__import-claude-design-from-url", { url: "https://x" }), cfg()).decision, "ask");
  assert.equal(decide(ev("mcp__Replit__create_app_from_prompt", {}), cfg({ createApps: "deny" })).decision, "deny");
});

test("hook output uses the PreToolUse permission decision shape", () => {
  const out = toHookOutput({ decision: "deny", reason: "r" });
  assert.deepEqual(out, { hookSpecificOutput: { hookEventName: "PreToolUse", permissionDecision: "deny", permissionDecisionReason: "r" } });
  assert.equal(toHookOutput(null), null);
});

test("config: project file, plugin option Repls, and malformed files", () => {
  const dir = mkdtempSync(join(tmpdir(), "rc-cfg-"));
  assert.deepEqual(loadConfig({ projectDir: dir, env: {} }).config.repls, []);
  const withOption = loadConfig({ projectDir: dir, env: { CLAUDE_PLUGIN_OPTION_REPL_IDS: `${OTHER}, not-a-uuid` } });
  assert.deepEqual(withOption.config.repls.map((r) => r.replId), [OTHER]);
  assert.equal(withOption.config.publish, "ask");
  mkdirSync(join(dir, ".claude"));
  writeFileSync(join(dir, ".claude", "replit-codegen.json"), JSON.stringify({ repls: [{ replId: CODEGEN, name: "c" }], publish: "deny" }));
  const fromFile = loadConfig({ projectDir: dir, env: {} });
  assert.equal(fromFile.error, null);
  assert.deepEqual(fromFile.config.repls.map((r) => r.replId), [CODEGEN]);
  writeFileSync(join(dir, ".claude", "replit-codegen.json"), "{ nope");
  assert.match(loadConfig({ projectDir: dir, env: {} }).error, /replit-codegen\.json/);
  writeFileSync(join(dir, ".claude", "replit-codegen.json"), JSON.stringify({ publish: "sometimes" }));
  assert.match(loadConfig({ projectDir: dir, env: {} }).error, /publish must be one of/);
});

test("patternToRegExp: basenames anywhere, anchored paths, dir prefixes, globs", () => {
  assert.ok(patternToRegExp("wrangler.toml").test("apps/platform/wrangler.toml"));
  assert.ok(patternToRegExp(".github/").test(".github/workflows/ci.yml"));
  assert.ok(!patternToRegExp(".github/").test("docs/.github-notes.md"));
  assert.ok(patternToRegExp("docs/canonical/").test("docs/canonical/adr/x.md"));
  assert.ok(!patternToRegExp("docs/canonical/").test("apps/docs/canonical/x.md"));
  assert.ok(patternToRegExp("**/migrations/").test("services/spine/migrations/001.sql"));
  assert.ok(patternToRegExp("wrangler.*").test("apps/web/wrangler.jsonc"));
  assert.ok(patternToRegExp(".env.*").test("apps/web/.env.local"));
});

test("the hook process reads the project config and prints a decision", () => {
  const dir = mkdtempSync(join(tmpdir(), "rc-hook-"));
  mkdirSync(join(dir, ".claude"));
  writeFileSync(join(dir, ".claude", "replit-codegen.json"), JSON.stringify({ repls: [{ replId: CODEGEN, name: "c" }], publish: "deny" }));
  const run = (event) =>
    spawnSync(process.execPath, [HOOK], { input: JSON.stringify(event), encoding: "utf8", env: { ...process.env, CLAUDE_PROJECT_DIR: dir } });
  const denied = run(ev("mcp__Replit__publish_app", { replId: CODEGEN }));
  assert.equal(denied.status, 0);
  assert.equal(JSON.parse(denied.stdout).hookSpecificOutput.permissionDecision, "deny");
  const passed = run(ev("mcp__Replit__update_app_using_prompt", { replId: CODEGEN }));
  assert.equal(passed.status, 0);
  assert.equal(passed.stdout, "");
  const garbage = spawnSync(process.execPath, [HOOK], { input: "not json", encoding: "utf8" });
  assert.equal(garbage.status, 0);
  assert.equal(garbage.stdout, "");
});
