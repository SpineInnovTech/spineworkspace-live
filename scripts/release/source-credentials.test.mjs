import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

// This extensionless config was omitted by extension-based source scans.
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
test("extensionless provider config keeps credentials in environment references", () => {
  assertEnvironmentCredentials(JSON.parse(readFileSync(new URL("../../y", import.meta.url), "utf8")));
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
