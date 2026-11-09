/** Isolated boundary tests: executes the real runtime module with a fake ledger.
 * No network, credentials, model inference, or production database is used.
 * Requires the repository's existing TypeScript dependency; no new packages.
 */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const ts = require('typescript');
const root = path.resolve(__dirname, '..');
function compile(file) {
  return ts.transpileModule(fs.readFileSync(file, 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText;
}
function boundary(rows, durable = true, calls = []) {
  const model = { exports: {} };
  vm.runInNewContext(compile(path.join(root, 'lib/twin-home-model.ts')), { exports: model.exports, module: model, require: () => { throw Error('unexpected model import'); } });
  class FakeLedger {
    constructor() { this.durable = durable; }
    async list(scope, limit, cursor) { calls.push({ method: 'list', scope, limit, cursor }); return rows; }
    async get(scope, id) { calls.push({ method: 'get', scope, id }); return rows.find(r => r.runId === id) ?? null; }
  }
  const runtime = { exports: {} };
  const imports = {
    'server-only': {},
    '@spineworkspace/cloudflare-adapters': { InMemoryRunLedger: FakeLedger },
    './store': {},
    '../twin-home-model': model.exports,
  };
  vm.runInNewContext(compile(path.join(root, 'lib/server/twin-runtime.ts')), {
    exports: runtime.exports, module: runtime, process: { env: {} },
    require: (id) => { if (!(id in imports)) throw Error(`Unexpected dependency: ${id}`); return imports[id]; },
  });
  return runtime.exports;
}
const actor = { userId: 'alice', tenantId: 'tenant-a', workspaceId: 'workspace-a', profile: 'admin', via: 'session' };
const own = { runId: 'own', tenantId: 'tenant-a', principalId: 'alice', workspaceId: 'workspace-a' };
const other = { runId: 'other', tenantId: 'tenant-a', principalId: 'bob', workspaceId: 'workspace-a' };
const foreign = { runId: 'foreign', tenantId: 'tenant-b', principalId: 'alice', workspaceId: 'workspace-a' };

test('runtime list releases only current-principal and tenant rows', async () => {
  const result = await boundary([own, other, foreign]).listTwinRuns(actor);
  assert.deepEqual(Array.from(result.runs, r => r.runId), ['own']);
});
test('runtime get cannot use an admin profile to read another principal', async () => {
  const api = boundary([own, other]);
  assert.equal((await api.getTwinRun(actor, 'other')).run, null);
  assert.equal((await api.getTwinRun(actor, 'own')).run.runId, 'own');
});
test('runtime get rejects foreign tenant rows even if ledger misbehaves', async () => {
  assert.equal((await boundary([foreign]).getTwinRun(actor, 'foreign')).run, null);
});
test('runtime absent record stays null and ephemeral history remains explicit', async () => {
  const api = boundary([], false);
  assert.equal((await api.getTwinRun(actor, 'missing')).run, null);
  assert.equal((await api.listTwinRuns(actor)).durability, 'ephemeral');
});
test('runtime list rejects blank principals rather than making an organization-wide read', async () => {
  assert.equal((await boundary([own]).listTwinRuns({ ...actor, userId: '' })).runs.length, 0);
});
test('runtime rejects another workspace and legacy unscoped rows even if the ledger returns them', async () => {
  const foreignWorkspace = { ...own, runId: 'other-workspace', workspaceId: 'workspace-b' };
  const unscoped = { ...own, runId: 'legacy', workspaceId: undefined };
  const api = boundary([own, foreignWorkspace, unscoped]);
  assert.deepEqual(Array.from((await api.listTwinRuns(actor)).runs, r => r.runId), ['own']);
  assert.equal((await api.getTwinRun(actor, foreignWorkspace.runId)).run, null);
  assert.equal((await api.getTwinRun(actor, unscoped.runId)).run, null);
});
test('runtime passes current scope and cursor into the ledger and exposes the last returned cursor', async () => {
  const rows = Array.from({ length: 21 }, (_, i) => ({ ...own, runId: `run-${i}` }));
  const calls = [];
  const api = boundary(rows, true, calls);
  const page = await api.listTwinRuns(actor, 'previous-page');
  assert.equal(page.runs.length, 20);
  assert.equal(page.nextCursor, 'run-19');
  assert.equal(calls[0].method, 'list');
  assert.equal(calls[0].limit, 21);
  assert.equal(calls[0].cursor, 'previous-page');
  await api.getTwinRun(actor, 'run-1');
  for (const call of calls) {
    assert.equal(call.scope.tenantId, actor.tenantId);
    assert.equal(call.scope.principalId, actor.userId);
    assert.equal(call.scope.workspaceId, actor.workspaceId);
  }
  assert.equal(calls[1].id, 'run-1');
  assert.equal((await boundary(rows.slice(0, 20)).listTwinRuns(actor)).nextCursor, null);
});
