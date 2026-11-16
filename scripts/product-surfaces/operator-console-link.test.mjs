import assert from 'node:assert/strict';
import test from 'node:test';
import { operatorConsoleNavigation, operatorConsoleUrl } from '../../apps/platform/lib/operator-console-link.ts';

test('only uses a configured HTTPS console or loopback development origin', () => {
  for (const origin of [undefined, '', '/control', 'javascript:alert(1)', 'http://example.com', 'https://user:password@example.com', 'https://console.example.com?tenant=other', 'https://console.example.com#token', 'https:outside.example', 'https:/outside.example', 'https:////outside.example', 'https://', 'https://console.example.com?', 'https://console.example.com#', 'https://console.example.com\\@outside.example', 'https://con\nsole.example.com', ' https://console.example.com']) {
    assert.equal(operatorConsoleUrl(origin), null, String(origin));
  }
  assert.equal(operatorConsoleUrl('https://console.example.com'), 'https://console.example.com/overview');
  assert.equal(operatorConsoleUrl('https://console.example.com/base/'), 'https://console.example.com/base/overview');
  assert.equal(operatorConsoleUrl('http://localhost:3003'), 'http://localhost:3003/overview');
});

test('a handoff never transfers tenant, workspace or credential context', () => {
  const nav = operatorConsoleNavigation('https://console.example.com');
  assert.equal(nav?.label, 'Platform Console');
  assert.equal(nav?.route, 'https://console.example.com/overview');
  assert.deepEqual(nav?.destinations, []);
  assert.equal(operatorConsoleNavigation(undefined), null);
  assert.equal(new URL(nav.route).search, '');
  assert.equal(new URL(nav.route).hash, '');
});
