/**
 * Platform Console upstream fixtures for the local mock Gateway.
 * Labeled mock data — not production truth.
 */

const APPROVAL_FIXTURES = [
  {
    kind: "workspace",
    planId: "xpl_mock_console_1",
    capabilityId: "crm.account.update",
    risk: "high",
    issuedAt: "2026-11-20T12:00:00.000Z",
    expiresAt: "2099-01-01T00:00:00.000Z",
  },
  {
    kind: "workspace",
    planId: "xpl_mock_console_2",
    capabilityId: "email.send",
    risk: "medium",
    issuedAt: "2026-11-21T08:30:00.000Z",
    expiresAt: "2099-01-01T00:00:00.000Z",
  },
];

function assertAdmin(identity) {
  if (!identity?.tenant_id || !identity.workspace_id) return { ok: false, status: 401, body: { error: "authentication_required" } };
  const role = String(identity.user?.role ?? "").toLowerCase();
  if (role !== "owner" && role !== "admin") {
    return { ok: false, status: 403, body: { error: "workspace_approval_read_forbidden" } };
  }
  return { ok: true };
}

function scopeHeaders(headers, identity) {
  const tenantId = headers["x-tenant-id"];
  const workspaceId = headers["x-expected-workspace-id"] ?? headers["x-workspace-id"];
  if (tenantId !== identity.tenant_id || workspaceId !== identity.workspace_id) {
    return { ok: false, status: 403, body: { error: "scope_mismatch" } };
  }
  return { ok: true, tenantId, workspaceId };
}

export function mockPlatformApprovalQueue(identity, headers) {
  const auth = assertAdmin(identity);
  if (!auth.ok) return auth;
  const scope = scopeHeaders(headers, identity);
  if (!scope.ok) return scope;
  return {
    ok: true,
    status: 200,
    body: {
      scope: { tenantId: scope.tenantId, workspaceId: scope.workspaceId },
      approvals: APPROVAL_FIXTURES,
      truncated: false,
      fixture: true,
      label: "mock-gateway — workspace approval queue samples",
    },
  };
}

export function mockPlatformConnections(identity, headers) {
  if (!identity?.tenant_id || !identity.workspace_id) {
    return { ok: false, status: 401, body: { error: "authentication_required" } };
  }
  const tenantId = headers["x-tenant-id"];
  if (tenantId && tenantId !== identity.tenant_id) {
    return { ok: false, status: 403, body: { error: "scope_mismatch" } };
  }
  const scopeTenant = tenantId ?? identity.tenant_id;
  const scopeWorkspace = identity.workspace_id;
  return {
    ok: true,
    status: 200,
    body: {
      data: [
        {
          connectionId: "cnn_mock_hubspot",
          tenantId: scopeTenant,
          workspaceId: scopeWorkspace,
          displayName: "HubSpot (mock)",
          provider: "hubspot",
          authorizationStatus: "active",
          owner: { actorId: identity.user?.id ?? "principal-demo", kind: "host" },
          facts: {
            connected: { state: "yes" },
            executable: { state: "yes" },
            ingestible: { state: "yes" },
            persistent: { state: "yes" },
          },
        },
        {
          connectionId: "cnn_mock_slack",
          tenantId: scopeTenant,
          workspaceId: scopeWorkspace,
          displayName: "Slack (mock)",
          provider: "slack",
          authorizationStatus: "pending",
          owner: { actorId: identity.user?.id ?? "principal-demo", kind: "host" },
          facts: {
            connected: { state: "no" },
            executable: { state: "no" },
            ingestible: { state: "no" },
            persistent: { state: "no" },
          },
        },
      ],
      fixture: true,
      label: "mock-gateway — marketplace connections samples",
    },
  };
}

/**
 * @param {{ pathname: string, method: string, headers: Record<string, string | string[] | undefined>, identity: import("./mock-workspace-identity.mjs").fixtureIdentity extends Function ? ReturnType<typeof import("./mock-workspace-identity.mjs").fixtureIdentity> : unknown, search: string }} input
 */
export function handlePlatformConsoleRoute(input) {
  const { pathname, method, identity, search } = input;
  const headers = Object.fromEntries(
    Object.entries(input.headers ?? {}).map(([key, value]) => [
      key.toLowerCase(),
      Array.isArray(value) ? value[0] : value,
    ])
  );

  if (pathname === "/api/v1/govern/approvals" && method === "GET") {
    if (search) return { handled: true, status: 400, body: { error: "invalid_request" } };
    const result = mockPlatformApprovalQueue(identity, headers);
    if (!result.ok) return { handled: true, status: result.status, body: result.body };
    return { handled: true, status: result.status, body: result.body };
  }

  if (pathname === "/api/v1/marketplace/connections" && method === "GET") {
    const result = mockPlatformConnections(identity, headers);
    if (!result.ok) return { handled: true, status: result.status, body: result.body };
    return { handled: true, status: result.status, body: result.body };
  }

  return { handled: false };
}