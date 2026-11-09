import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
const moduleUrl = new URL('../lib/twin-home-model.ts', import.meta.url);
const model = existsSync(moduleUrl) ? await import(moduleUrl.href) : {};

test('Twin Home has an implemented, scope-aware request and history model', () => {
  for (const name of ['ownsTwinRun', 'selectOwnTwinRuns', 'buildTwinRequest', 'parseTwinHistory', 'parseTwinResult', 'summarizeTwinRuns', 'describeTwinRun']) {
    assert.equal(typeof model[name], 'function', `${name} is missing`);
  }
});

const actor = { userId: 'user-a', tenantId: 'tenant-a' };
function run(extra = {}) {
  return {
    runId: 'run-1', workId: 'work-1', tenantId: 'tenant-a', principalId: 'user-a',
    intent: 'reasoning', question: 'Summarize this evidence', state: 'completed', outcome: 'answered',
    anchorIds: ['user-evidence'], attempts: [], proposals: [], promptVersion: 'test/1',
    policyVersion: 'test/1', persistence: 'durable', createdAt: '2026-11-09T02:00:00.000Z',
    result: { status: 'answered', answer: 'A bounded answer.', claims: [], uncertainty: '', proposals: [] },
    ...extra,
  };
}
const whenImplemented = (name, fn) => test(name, { skip: !model.ownsTwinRun }, fn);
whenImplemented('server scope requires both tenant and current principal', () => {
  assert.equal(model.ownsTwinRun(actor, run()), true);
  assert.equal(model.ownsTwinRun(actor, run({ tenantId: 'tenant-b' })), false);
  assert.equal(model.ownsTwinRun(actor, run({ principalId: 'user-b' })), false);
  assert.equal(model.ownsTwinRun({ userId: '', tenantId: 'tenant-a' }, run()), false);
  assert.equal(model.ownsTwinRun(actor, null), false);
});
whenImplemented('administrator profile does not implicitly reveal another member history', () => {
  const source = [run(), run({ runId: 'run-2', principalId: 'user-b' })];
  assert.deepEqual(model.selectOwnTwinRuns({ ...actor, profile: 'admin' }, source).map(r => r.runId), ['run-1']);
  assert.equal(source.length, 2);
});
whenImplemented('request contains only the existing question, intent and evidence contract', () => {
  assert.deepEqual(model.buildTwinRequest('  Explain this change  ', '  Source evidence  '), {
    question: 'Explain this change', intent: 'reasoning',
    anchors: [{ id: 'user-evidence', label: 'Context supplied by you', text: 'Source evidence', source: 'user-provided' }],
  });
  const req = model.buildTwinRequest('Valid question', '');
  for (const field of ['tenantId', 'userId', 'role', 'model', 'credential', 'onBehalfOf']) assert.equal(field in req, false);
  assert.deepEqual(req.anchors, []);
});
whenImplemented('question and evidence length limits are enforced without silent truncation', () => {
  assert.throws(() => model.buildTwinRequest('  a ', ''), /3/);
  assert.throws(() => model.buildTwinRequest('a'.repeat(2001), ''), /2,000/);
  assert.throws(() => model.buildTwinRequest('A valid question', 'a'.repeat(12001)), /12,000/);
  assert.equal(model.buildTwinRequest('a'.repeat(2000), '').question.length, 2000);
});
whenImplemented('history rejects a foreign principal instead of displaying or silently counting it', () => {
  assert.throws(() => model.parseTwinHistory({ runs: [run({ principalId: 'user-b' })], durability: 'durable' }, actor), /scope/i);
});
whenImplemented('history keeps ephemeral and durable states distinct', () => {
  assert.equal(model.parseTwinHistory({ runs: [], durability: 'ephemeral' }, actor).durability, 'ephemeral');
  assert.equal(model.parseTwinHistory({ runs: [], durability: 'durable' }, actor).runs.length, 0);
});
whenImplemented('history deduplicates records and orders the loaded window by creation time', () => {
  const second = run({ runId: 'run-2', createdAt: '2026-11-09T03:00:00.000Z' });
  const parsed = model.parseTwinHistory({ runs: [run(), second, run()], durability: 'durable' }, actor);
  assert.deepEqual(parsed.runs.map(r => r.runId), ['run-2', 'run-1']);
});
whenImplemented('malformed responses fail closed', () => {
  for (const value of [null, {}, { runs: [], durability: 'unknown' }, { runs: [run({ createdAt: 'not-a-date' })], durability: 'durable' }, { runs: [run({ state: 'success!' })], durability: 'durable' }]) {
    assert.throws(() => model.parseTwinHistory(value, actor));
  }
  assert.throws(() => model.parseTwinResult({ record: run({ result: { answer: '<script>' } }) }, actor));
});
whenImplemented('run result is scope checked and parsed from the existing record field', () => {
  assert.equal(model.parseTwinResult({ record: run(), durability: 'durable' }, actor).runId, 'run-1');
  assert.throws(() => model.parseTwinResult({ record: run({ tenantId: 'other' }) }, actor), /scope/i);
});
whenImplemented('model answer is not reported as verified external work', () => {
  const label = model.describeTwinRun(run());
  assert.equal(label.label, 'Answer ready');
  assert.doesNotMatch(label.label, /verified|executed|work complete/i);
});
whenImplemented('unknown and failed results remain visible exceptions', () => {
  assert.equal(model.describeTwinRun(run({ state: 'unknown', outcome: 'failed' })).label, 'Outcome unknown');
  assert.equal(model.describeTwinRun(run({ state: 'failed', outcome: 'blocked', blockedReason: 'activation_required' })).label, 'Setup required');
  assert.equal(model.describeTwinRun(run({ outcome: 'insufficient_evidence' })).label, 'More evidence needed');
});
whenImplemented('loaded-window counters never count proposals as human approvals', () => {
  const summary = model.summarizeTwinRuns([
    run(), run({ runId: 'b', state: 'model_running', outcome: 'blocked', result: undefined }),
    run({ runId: 'c', state: 'failed', outcome: 'blocked', blockedReason: 'policy_denied', result: undefined }),
  ]);
  assert.deepEqual(summary, { loaded: 3, inProgress: 1, attention: 1, answers: 1 });
  assert.equal('approvals' in summary, false);
});

const navUrl = new URL('../lib/console-navigation.ts', import.meta.url);
const nav = existsSync(navUrl) ? await import(navUrl.href) : {};
test('Twin Home navigation projection exists', () => assert.equal(typeof nav.withTwinHomeShortcut, 'function'));
const navTest = (name, fn) => test(name, { skip: !nav.withTwinHomeShortcut }, fn);
const groups = [
  { id: 'home', label: 'Home', route: '/', icon: 'home', defaultOpen: true, destinations: [{ id: 'overview', label: 'Overview', route: '/', roles: [], binding: 'bound' }] },
  { id: 'intelligence', label: 'Intelligence', route: '/intelligence', icon: 'sparkles', defaultOpen: false, destinations: [{ id: 'twin', label: 'Twin', route: '/intelligence/twin', roles: [], binding: 'contract' }, { id: 'agents', label: 'Twin Agents', route: '/intelligence/twin/agents', roles: [], binding: 'bound' }] },
];
navTest('Twin Home is pinned after Home without a duplicate destination', () => {
  const result = nav.withTwinHomeShortcut(groups);
  assert.deepEqual(result.map(g => g.id), ['home', 'twin-home', 'intelligence']);
  assert.equal(result.flatMap(g => g.destinations).filter(d => d.route === '/intelligence/twin').length, 1);
  assert.equal(groups[1].destinations.length, 2);
});
navTest('navigation does not add an unauthorized destination', () => {
  assert.deepEqual(nav.withTwinHomeShortcut([groups[0]]), [groups[0]]);
});
navTest('most specific destination prevents Twin and agent pages highlighting two groups', () => {
  const result = nav.withTwinHomeShortcut(groups);
  assert.equal(nav.activeConsoleGroup('/intelligence/twin', result), 'twin-home');
  assert.equal(nav.activeConsoleGroup('/intelligence/twin/agents', result), 'intelligence');
  assert.equal(nav.activeConsoleGroup('/not-intelligence', result), null);
});
navTest('pin projection is idempotent and keeps route segments distinct', () => {
  const once = nav.withTwinHomeShortcut(groups);
  assert.deepEqual(nav.withTwinHomeShortcut(once), once);
  assert.equal(nav.matchesConsoleRoute('/integrate-other', '/integrate'), false);
});

const apiUrl = new URL('../lib/twin-home-api.ts', import.meta.url);
const api = existsSync(apiUrl) ? await import(apiUrl.href) : {};
test('authenticated Twin API adapter exists', () => assert.equal(typeof api.readTwinHistory, 'function'));
const apiTest = (name, fn) => test(name, { skip: !api.readTwinHistory }, fn);
apiTest('reads use the existing route with credentials and no browser cache', async () => {
  let seen;
  const fake = async (url, init) => { seen = { url, init }; return new Response(JSON.stringify({ runs: [run()], durability: 'durable' })); };
  const result = await api.readTwinHistory(actor, new AbortController().signal, fake);
  assert.equal(result.runs.length, 1);
  assert.equal(seen.url, '/api/v1/twin');
  assert.equal(seen.init.credentials, 'same-origin');
  assert.equal(seen.init.cache, 'no-store');
});
apiTest('401 and 403 have distinct states', async () => {
  await assert.rejects(api.readTwinHistory(actor, new AbortController().signal, async () => new Response('', { status: 401 })), e => e.kind === 'expired');
  await assert.rejects(api.readTwinHistory(actor, new AbortController().signal, async () => new Response('', { status: 403 })), e => e.kind === 'denied');
});
apiTest('POST is never retried automatically and does not transmit actor claims', async () => {
  let calls = 0, body;
  const fake = async (_, init) => { calls++; body = JSON.parse(init.body); throw new Error('timeout'); };
  await assert.rejects(api.submitTwinObjective(actor, 'Review this', '', new AbortController().signal, fake), e => e.kind === 'unknown');
  assert.equal(calls, 1);
  assert.deepEqual(Object.keys(body).sort(), ['anchors', 'intent', 'question']);
});
apiTest('a successful HTTP response still needs a valid scoped record', async () => {
  await assert.rejects(api.submitTwinObjective(actor, 'Review this', '', new AbortController().signal, async () => new Response(JSON.stringify({ record: run({ principalId: 'other' }) }))), e => e.kind === 'unknown');
});

test('Twin Home presenter exists and distinguishes answers from external actions', () => {
  const path = new URL('../components/twin/twin-home-view.tsx', import.meta.url);
  assert.equal(existsSync(path), true, 'Twin Home presenter is missing');
  const source = readFileSync(path, 'utf8');
  assert.match(source, /What should we work on/);
  assert.match(source, /not an external action/);
  assert.doesNotMatch(source, /dangerouslySetInnerHTML|localStorage|sessionStorage/);
});
test('Twin Home controller has abort cleanup and an immediate duplicate-submission guard', () => {
  const path = new URL('../components/twin/twin-home-client.tsx', import.meta.url);
  assert.equal(existsSync(path), true, 'Twin Home client is missing');
  const source = readFileSync(path, 'utf8');
  assert.match(source, /submitting\.current/);
  assert.match(source, /abort\(/);
  assert.doesNotMatch(source, /localStorage|sessionStorage|TWIN_SERVICE_PRINCIPAL/);
});

test('Twin Home is composed at its existing route with server-resolved scope and capability-filtered links', () => {
  const path = new URL('../app/(shell)/intelligence/twin/page.tsx', import.meta.url);
  assert.ok(existsSync(path), 'Twin Home server composition must exist');
  const source = readFileSync(path, 'utf8');
  assert.match(source, /await getViewer\(\)/);
  assert.match(source, /visibleGroupsForRole/);
  assert.match(source, /<TwinHomeClient/);
  assert.match(source, /canUseRuntime=\{canReadConsoleData\(viewer\)\}/);
  assert.doesNotMatch(source, /localStorage|updateUserRole|initialProfile/);
});

test('Personal Twin history and detail enforce principal scope before returning records', () => {
  const path = new URL('../lib/server/twin-runtime.ts', import.meta.url);
  assert.ok(existsSync(path), 'The actual runtime read boundary must be patched');
  const source = readFileSync(path, 'utf8');
  assert.match(source, /selectOwnTwinRuns\(actor, /);
  assert.match(source, /ownsTwinRun\(actor, run\)/);
});

test('Shell pins Twin Home without replacing server-authorized navigation or Control Board decisions', () => {
  const path = new URL('../components/shell/console-shell.tsx', import.meta.url);
  assert.ok(existsSync(path));
  const source = readFileSync(path, 'utf8');
  assert.match(source, /withTwinHomeShortcut\(groups\)/);
  assert.match(source, /controlGroup=\{controlGroup\}/);
  assert.doesNotMatch(source, /initialProfile|updateUserRole/);
});
