import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import test from "node:test";

const ROOT = path.resolve(import.meta.dirname, "..");

function readJson(relPath) {
  return JSON.parse(readFileSync(path.join(ROOT, relPath), "utf8"));
}

test("all 6 Spine Network skills define valid name and description frontmatter", () => {
  const skillsDir = path.join(ROOT, "skills");
  const dirs = readdirSync(skillsDir, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name)
    .sort();
  assert.deepEqual(dirs, [
    "spine-connectors",
    "spine-context",
    "spine-continuity",
    "spine-governance",
    "spine-network",
    "spine-twin",
  ]);
  for (const dir of dirs) {
    const raw = readFileSync(path.join(skillsDir, dir, "SKILL.md"), "utf8");
    const m = raw.match(/^---\s*\r?\n([\s\S]*?)\r?\n---/);
    assert.ok(m, `${dir}/SKILL.md should have YAML frontmatter`);
    assert.match(m[1], /^name:\s*\S+/m, `${dir}/SKILL.md missing name`);
    assert.match(m[1], /^description:\s*.+/m, `${dir}/SKILL.md missing description`);
  }
});

test("multi-host plugin manifests, AGENTS bundle, and distribution stubs are synced and unreleased", () => {
  const required = [
    ".claude-plugin/plugin.json",
    ".claude-plugin/marketplace.json",
    ".claude-plugin/marketplace-internal.json",
    ".cursor-plugin/plugin.json",
    ".cursor-plugin/marketplace.json",
    ".mcp.json",
    "gemini-extension.json",
    "agentsmd/AGENTS.md",
    "distribution/claude/.claude-plugin/plugin.json",
    "distribution/cursor/mcp.json",
    "distribution/gemini/gemini-extension.json",
  ];
  for (const rel of required) {
    assert.ok(existsSync(path.join(ROOT, rel)), `missing ${rel}`);
  }

  const version = readJson(".claude-plugin/plugin.json").version;
  assert.equal(readJson(".claude-plugin/marketplace.json").metadata.version, version);
  assert.equal(readJson(".claude-plugin/marketplace-internal.json").metadata.version, version);
  assert.equal(readJson(".cursor-plugin/plugin.json").version, version);
  assert.equal(readJson(".cursor-plugin/marketplace.json").metadata.version, version);
  assert.equal(readJson("gemini-extension.json").version, version);

  for (const host of ["claude", "cursor", "gemini", "chatgpt", "vscode", "generic-mcp"]) {
    const pkg = readJson(`distribution/${host}/package.json`);
    assert.equal(pkg.spine?.published, false, `${host} must keep spine.published === false`);
  }

  execFileSync("bash", ["scripts/publish.sh", "--check"], { cwd: ROOT, stdio: "pipe" });
});
