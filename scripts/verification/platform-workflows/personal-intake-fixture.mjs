// Synthetic browser owner only. Real SQLite and PostgreSQL tests prove durable authority/receipt semantics.
const prefix = "/api/v1/activation/personal/hubspot";
export const personalFixtureIds = {
  activationId: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
  grantId: "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb",
  workId: "work-retained",
};
const states = new Map();
function send(res, status, value) {
  res.writeHead(status, { "content-type": "application/json", "cache-control": "no-store" });
  res.end(JSON.stringify(value));
  return true;
}
async function body(req) {
  let value = "";
  for await (const chunk of req) {
    value += chunk;
    if (value.length > 1024) throw new Error("fixture_body_too_large");
  }
  return JSON.parse(value || "{}");
}
export async function handlePersonalIntake(req, res, url, { tenant, workspaceId, user }) {
  const grants = "/api/v1/managed-connection-intents/hubspot/company-grants";
  if (
    ![prefix, grants, "/api/v1/activation/sources", "/api/v1/activation/runs"].some(
      (path) => url.pathname === path || url.pathname.startsWith(path + "/")
    )
  )
    return false;
  if (req.headers["x-expected-workspace-id"] !== workspaceId)
    return send(res, 409, { error: "workspace_scope_changed" });
  const scope = { tenantId: tenant, workspaceId, actorId: user },
    key = JSON.stringify(scope);
  if (!states.has(key)) states.set(key, { activation: null, receipt: null, calls: [] });
  const state = states.get(key);
  if (url.pathname === grants && req.method === "GET")
    return send(res, 200, {
      grants: [{ grantId: personalFixtureIds.grantId, companyId: "71021" }],
    });
  if (url.pathname === "/api/v1/activation/sources" && req.method === "GET")
    return send(res, 200, { sources: [] });
  if (url.pathname === "/api/v1/activation/runs" && req.method === "GET")
    return send(res, 200, { runs: [] });
  const suffix = url.pathname.slice(prefix.length);
  if (suffix === "/fixture-proof" && req.method === "GET")
    return send(res, 200, { fixture: true, ...state });
  if (suffix === "/fixture-commit" && req.method === "POST") {
    if (state.activation?.state !== "queued") return send(res, 409, {});
    state.receipt = {
      eventId: "a".repeat(64),
      eventHash: "b".repeat(64),
      canonicalId: "account-fixture",
      entityVersion: 1,
      projectionVersion: 1,
      committedAt: new Date().toISOString(),
    };
    return send(res, 200, { fixture: true });
  }
  state.calls.push({ method: req.method, path: suffix });
  const reply = (activation, status = 200) =>
    send(res, status, { scope, activations: activation ? [activation] : [] });
  if (suffix === "" && req.method === "GET") return reply(state.activation);
  if (suffix === "" && req.method === "POST") {
    const input = await body(req);
    if (
      input.workId !== personalFixtureIds.workId ||
      input.grantId !== personalFixtureIds.grantId ||
      Object.keys(input).length !== 2
    )
      return send(res, 409, { error: "owned_active_work_required" });
    const existing = Boolean(state.activation);
    state.activation ??= {
      id: personalFixtureIds.activationId,
      grantId: personalFixtureIds.grantId,
      workId: personalFixtureIds.workId,
      companyId: "71021",
      portalId: "42",
      state: "pending",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      receipt: null,
    };
    return reply(state.activation, existing ? 200 : 201);
  }
  if (!state.activation) return send(res, 404, {});
  if (suffix === `/${personalFixtureIds.activationId}/intake` && req.method === "POST") {
    if (Object.keys(await body(req)).length) return send(res, 400, {});
    state.activation.state = "queued";
    return reply(state.activation, 202);
  }
  if (suffix === `/${personalFixtureIds.activationId}` && req.method === "GET")
    return reply(
      state.receipt
        ? { ...state.activation, state: "verified", receipt: state.receipt }
        : state.activation
    );
  return send(res, 404, { error: "fixture_personal_route_not_found" });
}
