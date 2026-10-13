import test from "node:test";
import assert from "node:assert/strict";
import { activeCronDeclarations, validateEventDrivenWorkerConfig } from "./check-event-driven-worker-config.mjs";

test("commented cron examples never arm runtime schedules", () => {
  const source = '# [triggers]\n# crons = ["*/5 * * * *"]\n[[queues.consumers]]\nqueue = "connector-sync"\n';
  assert.deepEqual(activeCronDeclarations(source), []);
});
test("active cron and multiline cron declaration both fail closed", () => {
  const direct = '[triggers]\ncrons = ["*/5 * * * *"]\n';
  assert.equal(validateEventDrivenWorkerConfig(direct).length, 1);
  assert.equal(validateEventDrivenWorkerConfig('[triggers]\ncrons = [\n  "0 7 * * *"\n]').length, 1);
});
test("an explicitly empty cron list is permitted", () => {
  assert.deepEqual(validateEventDrivenWorkerConfig('[triggers]\ncrons = []\n'), []);
});
test("queue, HTTP and provider-event configurations pass", () => {
  assert.deepEqual(validateEventDrivenWorkerConfig('[[queues.consumers]]\nqueue = "sync-events"\n[vars]\nENVIRONMENT = "test"\n'), []);
});

test("JSONC cron schedule is rejected even without a TOML trigger", () => {
  assert.equal(validateEventDrivenWorkerConfig('{\n  "triggers": {\n    "crons": ["0 * * * *"]\n  }\n}').length, 1);
});
