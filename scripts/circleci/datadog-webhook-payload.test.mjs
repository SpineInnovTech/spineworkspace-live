import { test } from "node:test";
import assert from "node:assert/strict";
import {
  ORG_UUID,
  VALIDATE_URL,
  WEBHOOK_NAME,
  MONITOR_TAGS,
  buildPayload,
  buildHeaders,
  buildMonitorMention,
  PAYLOAD_TEMPLATE,
} from "./datadog-webhook-payload.mjs";

test("ORG_UUID matches canonical value", () => {
  assert.equal(ORG_UUID, "56de6307-ac6e-4364-af3e-95d1f0eaab00");
});

test("VALIDATE_URL contains org UUID", () => {
  assert.match(VALIDATE_URL, /56de6307-ac6e-4364-af3e-95d1f0eaab00/);
  assert.match(VALIDATE_URL, /^https:\/\/circleci\.com\/api\/v3\/deploy\/hooks\//);
});

test("WEBHOOK_NAME is spineworkspace-deploy", () => {
  assert.equal(WEBHOOK_NAME, "spineworkspace-deploy");
});

test("MONITOR_TAGS contains required envs", () => {
  assert.deepEqual(MONITOR_TAGS.envs, ["dev", "test", "prod"]);
});

test("MONITOR_TAGS signal_name matches WEBHOOK_NAME", () => {
  assert.equal(MONITOR_TAGS.signal_name, WEBHOOK_NAME);
});

test("buildPayload default produces correct structure", () => {
  const payload = buildPayload();
  assert.equal(payload.provider, "datadog");
  assert.equal(payload.alert_transition, "triggered");
  assert.match(payload.tags, /signal_name:spineworkspace-deploy/);
});

test("buildPayload respects custom env and component", () => {
  const payload = buildPayload({ env: "prod", component_name: "gateway", alert_transition: "recovered" });
  assert.match(payload.tags, /env:prod/);
  assert.match(payload.tags, /component_name:gateway/);
  assert.equal(payload.alert_transition, "recovered");
});

test("buildHeaders throws on invalid secret", () => {
  assert.throws(() => buildHeaders("invalid-secret"), /CCIVWH_/);
});

test("buildHeaders returns Authorization header with Bearer prefix", () => {
  const headers = buildHeaders("CCIVWH_test_fake_token");
  assert.equal(headers.Authorization, "Bearer CCIVWH_test_fake_token");
  assert.equal(headers["Content-Type"], "application/json");
});

test("buildMonitorMention returns @webhook-spineworkspace-deploy", () => {
  assert.equal(buildMonitorMention(), "@webhook-spineworkspace-deploy");
});

test("PAYLOAD_TEMPLATE has required provider field", () => {
  assert.equal(PAYLOAD_TEMPLATE.provider, "datadog");
});
