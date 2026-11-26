import assert from "node:assert/strict";
import { readFileSync, readdirSync, statSync } from "node:fs";
import test from "node:test";

// Extensionless configs are omitted by extension-based source scans. The stray
// root provider snippet `y` that this guarded was removed (#880); the guard now
// covers every extensionless JSON file at the repository root.
// Fail without reflecting a credential value into CI logs or assertion diffs.
function assertEnvironmentCredentials(value, path = "root") {
  if (!value || typeof value !== "object") return;
  for (const [key, child] of Object.entries(value)) {
    const next = `${path}.${key}`;
    if (/^(apiKey|api_key|secret|token|password)$/i.test(key) &&
      (typeof child !== "string" || !/^\$\{[A-Z][A-Z0-9_]*\}$/.test(child)))
      throw new Error(`Inline credential is forbidden at ${next}`);
    assertEnvironmentCredentials(child, next);
  }
}
const ROOT = new URL("../../", import.meta.url);

function extensionlessRootJson() {
  const found = [];
  for (const name of readdirSync(ROOT)) {
    if (name.includes(".")) continue;
    const url = new URL(name, ROOT);
    if (!statSync(url).isFile()) continue;
    try {
      found.push([name, JSON.parse(readFileSync(url, "utf8"))]);
    } catch {
      // Not JSON (for example a Dockerfile); extension-based scans and other gates cover it.
    }
  }
  return found;
}

test("extensionless root configs keep credentials in environment references", () => {
  for (const [name, config] of extensionlessRootJson()) {
    assert.doesNotThrow(() => assertEnvironmentCredentials(config), `${name} must not hold an inline credential`);
  }
});
test("credential scan rejects nested literals without printing their values", () => {
  const synthetic = "synthetic-fixture-do-not-log";
  try {
    assertEnvironmentCredentials({ provider: { test: { options: { apiKey: synthetic } } } });
    assert.fail("Expected inline credential rejection");
  } catch (error) {
    assert.match(error.message, /Inline credential is forbidden/);
    assert.equal(error.message.includes(synthetic), false);
  }
  assert.doesNotThrow(() => assertEnvironmentCredentials({ apiKey: "${PROVIDER_API_KEY}" }));
});
