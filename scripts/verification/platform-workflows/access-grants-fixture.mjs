// Isolated synthetic consent transport for Console/BFF browser checks only.
// Durable authorization and race proofs live in Tenants' actual SQLite tests.
const states = new Map();
const prefix = "/api/v1/access/grants";
const reply = (res, status, value) => {
  res.writeHead(status, { "content-type": "application/json", "cache-control": "no-store" });
  res.end(JSON.stringify(value));
  return true;
};
async function body(req) {
  let text = "";
  for await (const chunk of req) {
    text += chunk;
    if (text.length > 1024) throw new Error("fixture_body_limit");
  }
  return JSON.parse(text || "{}");
}
function initial() {
  return {
    readStatus: 200,
    afterRevokeReadStatus: null,
    calls: [],
    requestKey: null,
    row: {
      id: "con_fixture",
      clientId: "fixture-host",
      host: "Fixture continuity host",
      scopes: ["continuity:human"],
      decision: "granted",
      createdAt: "2026-11-10T12:00:00Z",
      expiresAt: null,
      revokedAt: null,
      effective: true,
      currentDecisionId: "con_fixture",
      currentClientEffective: true,
    },
  };
}
export async function handleAccessGrantsReadiness(req, res, url, scope) {
  if (process.env.FIXTURE_INTEGRATION_READINESS !== "1") return false;
  if (
    url.pathname !== "/fixture-consent-control" &&
    url.pathname !== prefix &&
    !url.pathname.startsWith(prefix + "/")
  )
    return false;
  const key = JSON.stringify([scope.tenant, scope.workspaceId, scope.user]);
  if (!states.has(key)) states.set(key, initial());
  let state = states.get(key);
  if (url.pathname === "/fixture-consent-control") {
    if (req.method === "GET") return reply(res, 200, { fixture: true, ...state });
    const command = await body(req);
    if (command.state === "reset") {
      state = initial();
      states.set(key, state);
    }
    if ([200, 401, 403, 409, 503].includes(command.readStatus))
      state.readStatus = command.readStatus;
    if ([401, 403, 409, 503].includes(command.afterRevokeReadStatus))
      state.afterRevokeReadStatus = command.afterRevokeReadStatus;
    return reply(res, 200, { fixture: true });
  }
  if (req.headers["x-expected-workspace-id"] !== scope.workspaceId) return reply(res, 409, {});
  state.calls.push({ method: req.method, path: url.pathname });
  const expected = {
    tenantId: scope.tenant,
    workspaceId: scope.workspaceId,
    principalId: scope.user,
  };
  if (req.method === "GET") {
    if (state.readStatus !== 200)
      return reply(res, state.readStatus, { error: "fixture_owner_unavailable" });
    if (url.pathname !== prefix && url.pathname !== prefix + "/con_fixture")
      return reply(res, 404, {});
    const row =
      url.pathname === prefix && state.row.revokedAt
        ? { ...state.row, id: "con_fixture_revoked", decision: "revoked" }
        : state.row;
    return reply(res, 200, {
      version: "access-grants.v1",
      kind: "continuity_consent",
      appliesTo: "organization",
      scope: expected,
      observedAt: new Date().toISOString(),
      records: [row],
      truncated: false,
    });
  }
  if (req.method === "POST" && url.pathname === prefix + "/con_fixture/revoke") {
    const command = await body(req);
    if (
      typeof command.requestKey !== "string" ||
      !/^[a-f0-9-]{36}$/i.test(command.requestKey) ||
      Object.keys(command).length !== 1
    )
      return reply(res, 400, {});
    if (state.requestKey && state.requestKey !== command.requestKey) return reply(res, 409, {});
    state.requestKey = command.requestKey;
    if (state.afterRevokeReadStatus) {
      state.readStatus = state.afterRevokeReadStatus;
      state.afterRevokeReadStatus = null;
    }
    state.row = {
      ...state.row,
      revokedAt: state.row.revokedAt || new Date().toISOString(),
      effective: false,
      currentClientEffective: false,
      currentDecisionId: "con_fixture_revoked",
    };
    return reply(res, 200, {
      scope: expected,
      grantId: "con_fixture",
      revocationId: "con_fixture_revoked",
    });
  }
  return reply(res, 405, {});
}
