// Synthetic owner responses only. No provider SDK, credential or network calls.
const prefix = "/api/v1/managed-connection-intents/providers";
let account = null,
  readStatus = 200;
const calls = [];
const reply = (res, status, value) => {
  res.writeHead(status, { "content-type": "application/json" });
  res.end(JSON.stringify(value));
  return true;
};
async function body(req) {
  let text = "";
  for await (const chunk of req) text += chunk;
  return JSON.parse(text || "{}");
}
export async function handleIntegrationReadiness(req, res, url, scope) {
  if (process.env.FIXTURE_INTEGRATION_READINESS !== "1") return false;
  if (url.pathname === "/fixture-provider-control") {
    if (req.method === "GET") return reply(res, 200, { fixture: true, account, calls });
    const command = await body(req);
    if (command.state === "authorized")
      account = {
        id: "11111111-1111-4111-8111-111111111111",
        providerId: "github",
        name: "GitHub",
        version: (account?.version ?? 0) + 1,
        enabled: true,
        updatedAt: new Date().toISOString(),
        state: "authorized",
        connectionScope: "personal",
        authorizationOnly: true,
      };
    if (command.state === "reset") {
      account = null;
      readStatus = 200;
      calls.length = 0;
    }
    if (command.readStatus) readStatus = command.readStatus;
    return reply(res, 200, { fixture: true });
  }
  if (url.pathname === "/api/v1/connectors/catalog")
    return reply(res, 200, {
      connectors: [
        {
          id: "github",
          name: "GitHub",
          category: "Engineering",
          connectionMethod: "nango",
          status: "available",
          authorizationReady: true,
          connectionScope: "personal",
          supportedEntities: ["repositories", "issues"],
          authType: "oauth",
          description: "Fixture authorization-only provider",
        },
      ],
    });
  if (url.pathname === "/api/v1/marketplace/connections") return reply(res, 200, { data: [] });
  if (url.pathname === "/api/v1/marketplace/connections/cnn_fixture" && req.method === "GET") {
    calls.push({ method: req.method, path: url.pathname });
    return reply(res, 200, { data: {
      connectionId: "cnn_fixture", tenantId: scope.tenant, workspaceId: scope.workspaceId,
      displayName: "Fixture revoked connection", provider: "github", authorizationStatus: "revoked",
      owner: { actorId: scope.user, kind: "user" },
      revokedAt: "2026-11-11T00:00:00.000Z",
      facts: {
        connected: { state: "no", reason: "Fixture authorization was revoked" },
        executable: { state: "no", reason: "No execution permission remains" },
        ingestible: { state: "no", reason: "No intake permission remains" },
        persistent: { state: "unknown", reason: "Persistence is not established by authorization" },
      },
      grants: [{ grantId: "grant_fixture", connectionId: "cnn_fixture", tenantId: scope.tenant,
        scopes: ["repository:read"], status: "revoked" }],
    } });
  }
  if (url.pathname === "/api/v1/managed-connection-intents/hubspot/authorization")
    return reply(res, 200, { state: "not_connected" });
  if (url.pathname === "/api/v1/managed-connection-intents/hubspot/adoption")
    return reply(res, 200, { available: [], adopted: null });
  if (url.pathname !== prefix && !url.pathname.startsWith(prefix + "/")) return false;
  if (req.headers["x-expected-workspace-id"] !== scope.workspaceId) return reply(res, 409, {});
  calls.push({ method: req.method, path: url.pathname });
  if (req.method === "GET" && readStatus !== 200)
    return reply(res, readStatus, { error: "fixture_unavailable" });
  if (url.pathname === prefix && req.method === "GET")
    return reply(res, 200, { accounts: account ? [account] : [] });
  if (url.pathname === prefix + "/github/authorize" && req.method === "POST")
    return reply(res, 200, {
      token: "synthetic-connect-session",
      expiresAt: new Date(Date.now() + 120_000).toISOString(),
    });
  if (url.pathname === prefix + "/github/status" && req.method === "GET")
    return reply(res, 200, {
      state: account?.state ?? "not_connected",
      ...(account ? { account } : {}),
    });
  if (url.pathname === prefix + "/github/disable" && req.method === "POST") {
    const command = await body(req);
    if (!account || command.version !== account.version) return reply(res, 409, {});
    account = {
      ...account,
      state: "disabled",
      enabled: false,
      version: account.version + 1,
      updatedAt: new Date().toISOString(),
    };
    return reply(res, 200, { account });
  }
  return reply(res, 404, {});
}
