import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  WEBHOOK_NAME,
  ORG_UUID,
  VALIDATE_URL,
  buildPayload,
  PAYLOAD_TEMPLATE,
  buildHeaders,
  MONITOR_TAGS,
  buildMonitorMention,
} from './datadog-webhook-payload.mjs';

describe('datadog-webhook-payload', () => {
  it('WEBHOOK_NAME is spineworkspace-deploy', () => {
    assert.equal(WEBHOOK_NAME, 'spineworkspace-deploy');
  });

  it('ORG_UUID matches CircleCI org', () => {
    assert.equal(ORG_UUID, '56de6307-ac6e-4364-af3e-95d1f0eaab00');
  });

  it('VALIDATE_URL includes org UUID and /validate path', () => {
    assert.match(VALIDATE_URL, /\/deploy\/hooks\/56de6307-ac6e-4364-af3e-95d1f0eaab00\/validate$/);
  });

  it('buildPayload default uses Datadog template vars', () => {
    const p = buildPayload();
    assert.equal(p.provider, 'datadog');
    assert.equal(p.alert_transition, '$ALERT_TRANSITION');
    assert.equal(p.tags, '$TAGS');
  });

  it('buildPayload accepts overrides', () => {
    const p = buildPayload({ alertTransition: 'Triggered', tags: 'env:prod' });
    assert.equal(p.alert_transition, 'Triggered');
    assert.equal(p.tags, 'env:prod');
  });

  it('PAYLOAD_TEMPLATE is valid JSON with required fields', () => {
    const parsed = JSON.parse(PAYLOAD_TEMPLATE);
    assert.equal(parsed.provider, 'datadog');
    assert.ok('alert_transition' in parsed);
    assert.ok('tags' in parsed);
  });

  it('buildHeaders returns Authorization Bearer', () => {
    const h = buildHeaders('CCIVWH_test');
    assert.equal(h.Authorization, 'Bearer CCIVWH_test');
    assert.equal(h['Content-Type'], 'application/json');
  });

  it('MONITOR_TAGS includes spineworkspace-deploy signal_name', () => {
    assert.equal(MONITOR_TAGS.signal_name, 'spineworkspace-deploy');
    assert.ok(MONITOR_TAGS.envs.includes('prod'));
    assert.ok(MONITOR_TAGS.component_names.includes('services'));
    assert.ok(MONITOR_TAGS.component_names.includes('gateway'));
  });

  it('buildMonitorMention returns @webhook-spineworkspace-deploy', () => {
    assert.equal(buildMonitorMention(), '@webhook-spineworkspace-deploy');
  });
});
