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

/** Stable review projections — SHA-256 hex placeholders, not production plan hashes. */
const APPROVAL_REVIEW_BY_PLAN = {
  xpl_mock_console_1: {
    planHash: "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa",
    toolCapabilityId: "hubspot.crm.account.update",
    reversibility: "compensatable",
    createdAt: "2026-11-20T12:00:00.000Z",
    effects: [
      {
        operation: "update",
        targetType: "account",
        targetId: "acct_mock_1001",
        description: "Update account segment from mock queue fixture (labeled sample).",
      },
    ],
  },
  xpl_mock_console_2: {
    planHash: "bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb",
    toolCapabilityId: "resend.email.send",
    reversibility: "irreversible",
    createdAt: "2026-11-21T08:30:00.000Z",
    effects: [{ operation: "send", targetType: "email", description: "Send workspace notification email (mock sample)." }],
  },
};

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

export function mockPlatformApprovalReview(identity, headers, planId) {
  const auth = assertAdmin(identity);
  if (!auth.ok) return auth;
  const scope = scopeHeaders(headers, identity);
  if (!scope.ok) return scope;
  const queueItem = APPROVAL_FIXTURES.find((item) => item.planId === planId);
  const review = APPROVAL_REVIEW_BY_PLAN[planId];
  if (!queueItem || !review) {
    return { ok: false, status: 404, body: { error: "approval_not_found" } };
  }
  return {
    ok: true,
    status: 200,
    body: {
      mode: "review_only",
      scope: { tenantId: scope.tenantId, workspaceId: scope.workspaceId },
      review: {
        planId,
        planHash: review.planHash,
        capabilityId: queueItem.capabilityId,
        toolCapabilityId: review.toolCapabilityId,
        risk: queueItem.risk,
        reversibility: review.reversibility,
        createdAt: review.createdAt,
        effects: review.effects,
      },
      fixture: true,
      label: "mock-gateway — workspace approval review sample",
    },
  };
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

function buildConnectionFixtures(identity, scopeTenant, scopeWorkspace) {
  const owner = { actorId: identity.user?.id ?? "principal-demo", kind: "host" };
  const baseFacts = (states) => ({
    connected: { state: states.connected, reason: "mock", evidence: { source: "mock-gateway", observedAt: "2026-11-20T12:00:00.000Z" } },
    executable: { state: states.executable, reason: "mock", evidence: { source: "mock-gateway", observedAt: "2026-11-20T12:00:00.000Z" } },
    ingestible: { state: states.ingestible, reason: "mock", evidence: { source: "mock-gateway", observedAt: "2026-11-20T12:00:00.000Z" } },
    persistent: { state: states.persistent, reason: "mock", evidence: { source: "mock-gateway", observedAt: "2026-11-20T12:00:00.000Z" } },
  });
  return [
    {
      connectionId: "cnn_mock_hubspot",
      tenantId: scopeTenant,
      workspaceId: scopeWorkspace,
      displayName: "HubSpot (mock)",
      provider: "hubspot",
      authorizationStatus: "active",
      health: "healthy",
      kind: "oauth",
      transport: "nango",
      custody: "host",
      capabilityVersion: "v1",
      updatedAt: "2026-11-20T12:00:00.000Z",
      owner,
      authority: { kind: "host", confirmedAt: "2026-11-20T12:00:00.000Z" },
      provenance: { source: "discovery", discoveredAt: "2026-11-19T12:00:00.000Z" },
      requestedScopes: ["crm.objects.companies.read"],
      grantedScopes: ["crm.objects.companies.read"],
      grants: [],
      consumers: [],
      capabilityRoutes: [],
      facts: baseFacts({
        connected: "yes",
        executable: "yes",
        ingestible: "yes",
        persistent: "yes",
      }),
    },
    {
      connectionId: "cnn_mock_slack",
      tenantId: scopeTenant,
      workspaceId: scopeWorkspace,
      displayName: "Slack (mock)",
      provider: "slack",
      authorizationStatus: "pending",
      health: "degraded",
      kind: "oauth",
      transport: "nango",
      custody: "host",
      capabilityVersion: "v1",
      updatedAt: "2026-11-21T08:30:00.000Z",
      owner,
      authority: { kind: "host" },
      provenance: { source: "discovery", discoveredAt: "2026-11-21T08:00:00.000Z" },
      requestedScopes: [],
      grantedScopes: [],
      grants: [],
      consumers: [],
      capabilityRoutes: [],
      facts: baseFacts({
        connected: "no",
        executable: "no",
        ingestible: "no",
        persistent: "no",
      }),
    },
  ];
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
      data: buildConnectionFixtures(identity, scopeTenant, scopeWorkspace),
      fixture: true,
      label: "mock-gateway — marketplace connections samples",
    },
  };
}

function buildAccessGrantFixtures(identity, scopeTenant, scopeWorkspace) {
  const principalId = identity.user?.id ?? "principal-demo";
  return {
    version: "access-grants.v1",
    kind: "continuity_consent",
    appliesTo: "organization",
    scope: {
      tenantId: scopeTenant,
      workspaceId: scopeWorkspace,
      principalId,
    },
    observedAt: "2026-11-25T12:00:00.000Z",
    records: [
      {
        id: "grant_mock_claude_desktop",
        clientId: "claude-desktop",
        host: "claude",
        scopes: ["spine:read", "context:assemble"],
        decision: "granted",
        createdAt: "2026-11-01T00:00:00.000Z",
        expiresAt: null,
        revokedAt: null,
        effective: true,
        currentDecisionId: "grant_mock_claude_desktop",
        currentClientEffective: true,
      },
      {
        id: "grant_mock_cursor",
        clientId: "cursor-agent",
        host: "cursor",
        scopes: ["spine:read"],
        decision: "granted",
        createdAt: "2026-11-10T00:00:00.000Z",
        expiresAt: null,
        revokedAt: null,
        effective: true,
        currentDecisionId: "grant_mock_cursor",
        currentClientEffective: true,
      },
    ],
    truncated: false,
  };
}

/** Stable 64-hex id — matches Platform activation BFF run id validation. */
export const MOCK_ACTIVATION_RUN_ID =
  "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa";

function activationStep(stepId, label, ordinal, status, extra = {}) {
  return {
    stepId,
    ordinal,
    label,
    description: "",
    input: null,
    status,
    attempt: 1,
    detail: status === "partial" ? "2 of 3 domains covered" : null,
    failure:
      status === "failed"
        ? { code: "readback_mismatch", message: "Readback did not match (mock sample)." }
        : null,
    startedAt: "2026-11-10T10:00:00.000Z",
    finishedAt: status === "succeeded" ? "2026-11-10T10:05:00.000Z" : null,
    evidence: [],
    ...extra,
  };
}

function buildActivationRunDetail(identity, scopeWorkspace) {
  return {
    run: {
      runId: MOCK_ACTIVATION_RUN_ID,
      workspaceId: scopeWorkspace,
      sourceKind: "connection",
      sourceRef: "cnn_mock_hubspot",
      status: "partial",
      currentStep: "hydration",
      updatedAt: "2026-11-25T12:00:00.000Z",
      planHash: null,
      configVersion: 1,
      failure: null,
      coverage: {
        overall: "partial",
        required: { total: 3, covered: 2, stale: 0, unmet: 1, unknown: 0 },
      },
      nextAction: { kind: "continue", stepId: "hydration", label: "Continue hydration" },
      steps: [
        activationStep("discovery", "Discovery", 1, "succeeded"),
        activationStep("consent", "Consent", 2, "succeeded"),
        activationStep("hydration", "Hydration", 3, "partial"),
        activationStep("verification", "Verification", 4, "pending"),
      ],
    },
    fixture: true,
    label: "mock-gateway — activation run sample",
  };
}

export function mockPlatformActivationRuns(identity, headers) {
  if (!identity?.tenant_id || !identity.workspace_id) {
    return { ok: false, status: 401, body: { error: "authentication_required" } };
  }
  const tenantId = headers["x-tenant-id"];
  const workspaceId = headers["x-expected-workspace-id"] ?? headers["x-workspace-id"];
  if (tenantId && tenantId !== identity.tenant_id) {
    return { ok: false, status: 403, body: { error: "scope_mismatch" } };
  }
  if (workspaceId && workspaceId !== identity.workspace_id) {
    return { ok: false, status: 403, body: { error: "scope_mismatch" } };
  }
  const scopeWorkspace = workspaceId ?? identity.workspace_id;
  return {
    ok: true,
    status: 200,
    body: {
      runs: [
        {
          runId: MOCK_ACTIVATION_RUN_ID,
          workspaceId: scopeWorkspace,
          sourceKind: "connection",
          sourceRef: "cnn_mock_hubspot",
          status: "partial",
          currentStep: "hydration",
          updatedAt: "2026-11-25T12:00:00.000Z",
        },
      ],
      fixture: true,
    },
  };
}

export function mockPlatformActivationRunDetail(identity, headers, runId) {
  if (runId !== MOCK_ACTIVATION_RUN_ID) {
    return { ok: false, status: 404, body: { error: "activation_run_not_found" } };
  }
  const base = mockPlatformActivationRuns(identity, headers);
  if (!base.ok) return base;
  const workspaceId = headers["x-expected-workspace-id"] ?? headers["x-workspace-id"] ?? identity.workspace_id;
  return { ok: true, status: 200, body: buildActivationRunDetail(identity, workspaceId) };
}

export function mockPlatformActivationSources(identity, headers) {
  const base = mockPlatformActivationRuns(identity, headers);
  if (!base.ok) return base;
  return {
    ok: true,
    status: 200,
    body: {
      sources: [{ id: "cnn_mock_hubspot", name: "HubSpot (mock)", health: "healthy" }],
      fixture: true,
    },
  };
}

export function mockPlatformAccessGrants(identity, headers) {
  if (!identity?.tenant_id || !identity.workspace_id) {
    return { ok: false, status: 401, body: { error: "authentication_required" } };
  }
  const tenantId = headers["x-tenant-id"];
  const workspaceId = headers["x-expected-workspace-id"] ?? headers["x-workspace-id"];
  if (tenantId && tenantId !== identity.tenant_id) {
    return { ok: false, status: 403, body: { error: "scope_mismatch" } };
  }
  if (workspaceId && workspaceId !== identity.workspace_id) {
    return { ok: false, status: 403, body: { error: "scope_mismatch" } };
  }
  const scopeTenant = tenantId ?? identity.tenant_id;
  const scopeWorkspace = workspaceId ?? identity.workspace_id;
  return {
    ok: true,
    status: 200,
    body: buildAccessGrantFixtures(identity, scopeTenant, scopeWorkspace),
  };
}

export function mockPlatformConnectionDetail(identity, headers, connectionId) {
  const list = mockPlatformConnections(identity, headers);
  if (!list.ok) return list;
  const match = list.body.data.find((item) => item.connectionId === connectionId);
  if (!match) {
    return { ok: false, status: 404, body: { error: "connection_not_found" } };
  }
  return {
    ok: true,
    status: 200,
    body: {
      data: match,
      fixture: true,
      label: "mock-gateway — marketplace connection detail sample",
    },
  };
}

const GOVERNANCE_CONSOLE_VIEWS = new Set(["activity", "executions", "audit", "traces", "observability"]);

function governanceConsoleRow(planId, capabilityId, risk, correlationId, tenantId, workspaceId, planHash) {
  return {
    planId,
    capabilityId,
    risk,
    requestedAt: planId === "xpl_mock_console_1" ? "2026-11-20T12:00:00.000Z" : "2026-11-21T08:30:00.000Z",
    correlationId,
    policyDecision: "approval_required",
    policySnapshotId: "policy-mock-console",
    outcome: {
      scope: { tenantId, workspaceId },
      execution_plan_id: planId,
      governance_decision_id: `govdec_${planId}`,
      plan_hash: planHash,
      decision: null,
      history: [],
      execution: null,
      complete: false,
    },
  };
}

function governanceConsoleCounts(rows) {
  return {
    sampleSize: rows.length,
    policyBlocked: rows.filter((row) => row.policyDecision === "blocked").length,
    awaitingReview: rows.filter(
      (row) => row.policyDecision === "approval_required" && !row.outcome.decision && !row.outcome.execution,
    ).length,
    approved: 0,
    rejected: 0,
    claimed: 0,
    receipts: 0,
    unreceiptedClaims: 0,
    independentlyVerified: 0,
  };
}

function buildGovernanceConsoleEvidence(identity, scopeTenant, scopeWorkspace, view) {
  const principalId = identity.user?.id ?? "principal-demo";
  const rows = [
    governanceConsoleRow(
      "xpl_mock_console_1",
      "crm.account.update",
      "high",
      "corr_mock_console_1",
      scopeTenant,
      scopeWorkspace,
      "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa",
    ),
    governanceConsoleRow(
      "xpl_mock_console_2",
      "email.send",
      "medium",
      "corr_mock_console_2",
      scopeTenant,
      scopeWorkspace,
      "bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb",
    ),
  ];
  return {
    version: "governance-console.v1",
    scope: { tenantId: scopeTenant, workspaceId: scopeWorkspace, principalId },
    view,
    asOf: "2026-11-25T12:00:00.000Z",
    rows,
    truncated: false,
    counts: governanceConsoleCounts(rows),
    fixture: true,
    label: "mock-gateway — governance-console sample",
  };
}

const KNOWLEDGE_FIXTURE_HITS = [
  {
    chunkId: "chunk_mock_renewal_1",
    content:
      "Fixture evidence: renewal timeline, owner assignment, and Customer Zero demonstration notes for the Platform Console.",
    sourceType: "document",
    sourceName: "Northwind renewal brief (mock)",
    entityType: "account",
    entityId: "acct_mock_northwind",
    governanceState: "approved",
  },
  {
    chunkId: "chunk_mock_governance_1",
    content: "Fixture evidence: governance plan correlation and approval review samples for workspace admins.",
    sourceType: "file",
    sourceName: "Governance trace appendix (mock)",
    entityType: null,
    entityId: null,
    governanceState: "staging",
  },
];

function assertWorkspaceSession(identity) {
  if (!identity?.tenant_id || !identity.workspace_id) {
    return { ok: false, status: 401, body: { error: "authentication_required" } };
  }
  return { ok: true };
}

const MOCK_INTAKE_REF = `intake:${"d".repeat(64)}`;

function mockContextGraphBody(identity) {
  const principalId = identity.user?.id;
  if (!principalId) return null;
  return {
    version: "context-graph.v1",
    scope: {
      tenantId: identity.tenant_id,
      workspaceId: identity.workspace_id,
      principalId,
    },
    observedAt: "2026-11-25T12:00:00.000Z",
    nodes: [
      {
        id: "acct_mock_northwind",
        label: "Northwind (mock)",
        type: "account",
        version: 1,
        source: "hubspot",
        admittedAt: "2026-11-25T11:00:00.000Z",
        evidenceRef: MOCK_INTAKE_REF,
      },
      {
        id: "person_mock_ada",
        label: "Ada North (mock)",
        type: "contact",
        version: 1,
        source: "hubspot",
        admittedAt: "2026-11-25T11:02:00.000Z",
        evidenceRef: MOCK_INTAKE_REF,
      },
    ],
    edges: [
      {
        id: "edge_mock_owns",
        from: "acct_mock_northwind",
        to: "person_mock_ada",
        relation: "has contact",
        observedAt: "2026-11-25T11:03:00.000Z",
      },
    ],
    truncated: false,
    fixture: true,
    label: "mock-gateway — admitted graph sample. Relationships are recorded, not inferred.",
  };
}

function mockIntelligenceConsoleBody(identity) {
  const principalId = identity.user?.id;
  if (!principalId) return null;
  return {
    version: "intelligence-console.v1",
    scope: {
      tenantId: identity.tenant_id,
      workspaceId: identity.workspace_id,
      principalId,
    },
    observedAt: "2026-11-25T12:00:00.000Z",
    control: {
      revision: 0,
      updatedAt: null,
      updatedBy: null,
      policy: {
        routing: { enabled: false, allowedRouteIds: [] },
        memory: { mode: "disabled", recallLimit: 8 },
        contributors: [],
      },
    },
    catalogState: "loaded",
    routes: [],
    routesTruncated: false,
    memoryProvider: {
      id: "supermemory",
      configured: false,
      scope: "tenant_workspace_user",
      canonicalAuthority: false,
    },
    previews: [],
  };
}

/** Billing usage list, same envelope as `GET /v1/usage/:tenantId`. */
export function mockPlatformBillingUsage(identity, headers, tenantId) {
  const auth = assertWorkspaceSession(identity);
  if (!auth.ok) return auth;
  const scope = scopeHeaders(headers, identity);
  if (!scope.ok) return scope;
  if (tenantId !== identity.tenant_id) {
    return { ok: false, status: 403, body: { error: "scope_mismatch" } };
  }
  return {
    ok: true,
    status: 200,
    body: {
      fixture: true,
      usage: [{ metric_key: "console.reads (mock)", total: 0, count: 0 }],
    },
  };
}

/** Default intelligence policy. No route is admitted and no model call is recorded. */
export function mockPlatformIntelligenceConsole(identity, headers) {
  const auth = assertWorkspaceSession(identity);
  if (!auth.ok) return auth;
  const scope = scopeHeaders(headers, identity);
  if (!scope.ok) return scope;
  const body = mockIntelligenceConsoleBody(identity);
  if (!body) return { ok: false, status: 401, body: { error: "product_session_required" } };
  return { ok: true, status: 200, body };
}

/** Admitted workspace graph, same envelope as `context-graph.v1`. */
export function mockPlatformContextGraph(identity, headers) {
  const auth = assertWorkspaceSession(identity);
  if (!auth.ok) return auth;
  const scope = scopeHeaders(headers, identity);
  if (!scope.ok) return scope;
  const body = mockContextGraphBody(identity);
  if (!body) return { ok: false, status: 401, body: { error: "product_session_required" } };
  return { ok: true, status: 200, body };
}

const MOCK_PIPELINE_RUN_ID = `pr_${"c".repeat(64)}`;

function mockPipelineConsoleBody(identity, runId) {
  const principalId = identity.user?.id;
  if (!principalId) return null;
  const run = {
    id: MOCK_PIPELINE_RUN_ID,
    traceId: "trace-mock-northwind",
    source: "hubspot (mock)",
    sourceType: "webhook",
    runsAs: null,
    bindingId: null,
    firstObservedAt: "2026-11-25T11:00:00.000Z",
    lastObservedAt: "2026-11-25T11:05:00.000Z",
    latestStage: "analyze",
    latestObservation: "processed",
    checkpointCount: 1,
    errorCount: 0,
  };
  const steps = runId
    ? [
        {
          id: "step_mock_analyze",
          runId: MOCK_PIPELINE_RUN_ID,
          stage: "analyze",
          attempt: 1,
          observation: "processed",
          observedAt: "2026-11-25T11:05:00.000Z",
          durationMs: 40,
        },
      ]
    : [];
  return {
    version: "pipeline-console.v1",
    scope: {
      tenantId: identity.tenant_id,
      workspaceId: identity.workspace_id,
      principalId,
    },
    observedAt: "2026-11-25T12:00:00.000Z",
    workflow: {
      id: "normalization",
      revision: 0,
      enabled: true,
      pendingIntakeCount: 0,
      deliveryUnconfirmedCount: 0,
      updatedAt: null,
      updatedBy: null,
    },
    runs: runId && runId !== MOCK_PIPELINE_RUN_ID ? [] : [run],
    steps,
    truncated: false,
    fixture: true,
    label: "mock-gateway — pipeline observation sample. A checkpoint is not canonical acceptance.",
  };
}

/** Pipeline observation ledger, same envelope as `pipeline-console.v1`. */
export function mockPlatformPipelineConsole(identity, headers, runId) {
  const auth = assertWorkspaceSession(identity);
  if (!auth.ok) return auth;
  const scope = scopeHeaders(headers, identity);
  if (!scope.ok) return scope;
  const body = mockPipelineConsoleBody(identity, runId);
  if (!body) return { ok: false, status: 401, body: { error: "product_session_required" } };
  if (runId && runId !== MOCK_PIPELINE_RUN_ID) {
    return { ok: false, status: 404, body: { error: "pipeline_run_not_found" } };
  }
  return { ok: true, status: 200, body };
}

/** Document list, same envelope as Knowledge `GET /v1/knowledge/documents`. */
export function mockPlatformKnowledgeDocuments(identity, headers) {
  const auth = assertWorkspaceSession(identity);
  if (!auth.ok) return auth;
  const scope = scopeHeaders(headers, identity);
  if (!scope.ok) return scope;
  return {
    ok: true,
    status: 200,
    body: {
      success: true,
      fixture: true,
      correlation_id: "corr_mock_documents",
      data: [
        {
          id: "doc_mock_northwind",
          title: "Northwind renewal brief (mock)",
          entity_type: "account",
          entity_id: "acct_mock_northwind",
          status: "ready",
          chunk_count: 1,
          created_at: "2026-11-25T11:20:00.000Z",
        },
      ],
    },
  };
}

/** Approved org-memory list, same envelope as Knowledge `GET /v1/knowledge/memories`. */
export function mockPlatformCognitiveMemories(identity, headers) {
  const auth = assertWorkspaceSession(identity);
  if (!auth.ok) return auth;
  const scope = scopeHeaders(headers, identity);
  if (!scope.ok) return scope;
  return {
    ok: true,
    status: 200,
    body: {
      success: true,
      fixture: true,
      correlation_id: "corr_mock_memories",
      data: [
        {
          id: "mem_mock_northwind",
          type: "insight",
          content: "Northwind renewal note (mock)",
          tags: ["renewal"],
          created_at: "2026-11-25T11:30:00.000Z",
          status: "active",
          confidence: 50,
        },
      ],
    },
  };
}

export function mockPlatformTwinSignals(identity, headers) {
  const auth = assertWorkspaceSession(identity);
  if (!auth.ok) return auth;
  const scope = scopeHeaders(headers, identity);
  if (!scope.ok) return scope;
  const principalId = identity.user?.id;
  if (!principalId) return { ok: false, status: 401, body: { error: "product_session_required" } };
  return {
    ok: true,
    status: 200,
    body: {
      version: "workspace-twin-signals.v1",
      scope: {
        tenantId: identity.tenant_id,
        workspaceId: identity.workspace_id,
        principalId,
      },
      source: "canonical_admission",
      observedAt: "2026-11-25T12:00:00.000Z",
      inferencePerformed: false,
      truncated: false,
      signals: [
        {
          id: "sig_mock_northwind",
          entityId: "acct_mock_northwind",
          label: "Northwind renewal (mock)",
          entityType: "account",
          version: 1,
          admittedAt: "2026-11-25T11:00:00.000Z",
          evidenceRef: "intake:dddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddd",
        },
      ],
    },
  };
}

export function mockPlatformDeveloperConsole(identity, headers) {
  const auth = assertAdmin(identity);
  if (!auth.ok) return auth;
  const scope = scopeHeaders(headers, identity);
  if (!scope.ok) return scope;
  return {
    ok: true,
    status: 200,
    body: {
      scope: { tenantId: identity.tenant_id, workspaceId: identity.workspace_id },
      coverage: "console_api_checks",
      asOf: "2026-11-25T12:00:00.000Z",
      operations: [
        {
          operationId: "session_actor",
          label: "Session actor (mock)",
          method: "GET",
          path: "/api/v1/auth/session",
        },
      ],
      requests: [],
      usage: {
        since: "2026-11-24T12:00:00.000Z",
        requests: 0,
        completed: 0,
        errors: 0,
        averageDurationMs: null,
      },
      webhookRuntime: {
        available: false,
        allowedOrigins: [],
        eventTypes: ["developer.check.completed"],
      },
      webhooks: [],
      deliveries: [],
      fixture: true,
      label: "mock-gateway — developer console sample",
    },
  };
}

export function mockPlatformMcpInventory(identity, headers) {
  const auth = assertWorkspaceSession(identity);
  if (!auth.ok) return auth;
  const scope = scopeHeaders(headers, identity);
  if (!scope.ok) return scope;
  return {
    ok: true,
    status: 200,
    body: {
      version: "mcp-inventory.v1",
      scope: { tenantId: identity.tenant_id, workspaceId: identity.workspace_id },
      discoveryConfigured: false,
      execution: "dynamic_endpoint_adapter_unavailable",
      items: [
        {
          serverId: "srv_mock_northwind",
          name: "Northwind MCP (mock)",
          url: "https://mcp.fixture.example/northwind",
          revision: 1,
          state: "discovered",
          attempt: 1,
          snapshotHash: null,
          reviewedHash: null,
          tools: [],
          resources: [],
          prompts: [],
          lastError: "labeled fixture sample",
          updatedAt: "2026-11-25T12:00:00.000Z",
        },
      ],
      fixture: true,
      label: "mock-gateway — MCP inventory sample",
    },
  };
}

export function mockPlatformOnboardingSchema(identity, headers) {
  const auth = assertWorkspaceSession(identity);
  if (!auth.ok) return auth;
  const scope = scopeHeaders(headers, identity);
  if (!scope.ok) return scope;
  const appliedBy = identity.user?.id;
  if (!appliedBy) return { ok: false, status: 401, body: { error: "product_session_required" } };
  return {
    ok: true,
    status: 200,
    body: {
      record: {
        schemaId: "schema_mock_workspace_1",
        tenantId: identity.tenant_id,
        workspaceId: identity.workspace_id,
        version: 1,
        contentHash: "cccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccc",
        status: "validated",
        schema: {
          entityTypes: ["account", "contact"],
          domains: ["customer"],
          capabilities: ["crm.account.update"],
        },
        validation: { valid: true, issues: [] },
        appliedBy,
        createdAt: "2026-11-25T12:00:00.000Z",
      },
      fixture: true,
      label: "mock-gateway — validated workspace schema sample",
    },
  };
}

export function mockPlatformKnowledgeSearch(identity, headers, query, limitParam) {
  const auth = assertWorkspaceSession(identity);
  if (!auth.ok) return auth;
  const scope = scopeHeaders(headers, identity);
  if (!scope.ok) return scope;
  const q = typeof query === "string" ? query.trim() : "";
  if (!q || q.length > 1000) {
    return {
      ok: false,
      status: 400,
      body: {
        error: "invalid_request",
        message: "Provide q (1–1000 characters) and an optional limit from 1 to 100.",
      },
    };
  }
  let limit = 10;
  if (limitParam !== null && limitParam !== undefined && limitParam !== "") {
    if (!/^\d+$/.test(String(limitParam))) {
      return {
        ok: false,
        status: 400,
        body: {
          error: "invalid_request",
          message: "Provide q (1–1000 characters) and an optional limit from 1 to 100.",
        },
      };
    }
    limit = Number(limitParam);
    if (limit < 1 || limit > 100) {
      return {
        ok: false,
        status: 400,
        body: {
          error: "invalid_request",
          message: "Provide q (1–1000 characters) and an optional limit from 1 to 100.",
        },
      };
    }
  }
  const needle = q.toLowerCase();
  const matches = KNOWLEDGE_FIXTURE_HITS.filter(
    (row) =>
      row.content.toLowerCase().includes(needle) ||
      (row.sourceName && row.sourceName.toLowerCase().includes(needle)) ||
      (row.entityId && row.entityId.toLowerCase().includes(needle))
  ).slice(0, limit);
  return {
    ok: true,
    status: 200,
    body: {
      success: true,
      data: {
        query: q,
        totalResults: matches.length,
        results: matches,
      },
      fixture: true,
      label: "mock-gateway — knowledge search sample",
    },
  };
}

export function mockPlatformContinuityConsole(identity, headers) {
  const auth = assertWorkspaceSession(identity);
  if (!auth.ok) return auth;
  const scope = scopeHeaders(headers, identity);
  if (!scope.ok) return scope;
  const workspaceId = headers["x-expected-workspace-id"] ?? headers["x-workspace-id"];
  if (workspaceId && workspaceId !== identity.workspace_id) {
    return { ok: false, status: 409, body: { error: "workspace_scope_changed" } };
  }
  const principalId = identity.user?.id;
  if (!principalId) {
    return { ok: false, status: 401, body: { error: "product_session_required" } };
  }
  const observedAt = "2026-11-25T12:00:00.000Z";
  return {
    ok: true,
    status: 200,
    body: {
      version: "continuity-console.v1",
      scope: {
        tenantId: identity.tenant_id,
        workspaceId: identity.workspace_id,
        principalId,
      },
      observedAt,
      truncated: false,
      runs: [
        {
          runId: "run_mock_continuity_1",
          workId: "work_mock_renewal_save",
          workTitle: "Northwind renewal save",
          currentStage: "execute",
          status: "running",
          capabilityId: "crm.account.update",
          planId: "xpl_mock_console_1",
          executionId: null,
          receiptId: null,
          verificationState: "pending",
          reconciliationState: null,
          startedAt: "2026-11-25T10:00:00.000Z",
          updatedAt: "2026-11-25T11:30:00.000Z",
          completedAt: null,
          verifiedAt: null,
          reconciledAt: null,
          canonicalRefreshAt: null,
          stages: [
            {
              stage: "propose",
              enteredAt: "2026-11-25T10:00:00.000Z",
              outcome: "submitted",
            },
            {
              stage: "execute",
              enteredAt: "2026-11-25T11:00:00.000Z",
              outcome: null,
            },
          ],
          stagesTruncated: false,
        },
      ],
    },
  };
}

export function mockPlatformWorkspaceDiscovery(identity, headers) {
  if (!identity?.tenant_id || !identity.workspace_id) {
    return {
      ok: false,
      status: 401,
      body: {
        contractVersion: "workspace-discovery.v1",
        traceId: "trace_mock_discovery_denied",
        error: "unresolved_principal",
        detail: "Workspace discovery requires a verified tenant and workspace.",
      },
    };
  }
  const tenantId = headers["x-tenant-id"];
  if (tenantId && tenantId !== identity.tenant_id) {
    return { ok: false, status: 403, body: { error: "scope_mismatch" } };
  }
  const workspaceId = identity.workspace_id;
  const traceId = "trace_mock_workspace_discovery";
  return {
    ok: true,
    status: 200,
    body: {
      contractVersion: "workspace-discovery.v1",
      traceId,
      tenantId: identity.tenant_id,
      workspaceId,
      generatedAt: "2026-11-25T12:00:00.000Z",
      state: "ready",
      data: {
        navigation: [
          {
            id: "platform-console",
            label: "Platform Console",
            items: [
              {
                id: "integrate",
                label: "Integration Manager",
                route: "/integrate",
                visibility: "visible",
                access: "admin",
              },
              {
                id: "govern-approvals",
                label: "Approvals",
                route: "/govern/approvals",
                visibility: "visible",
                access: "admin",
                badge: { value: 2, severity: "warning" },
              },
              {
                id: "configure-discovery",
                label: "Capability discovery",
                route: "/configure/discovery",
                visibility: "visible",
                access: "read",
              },
            ],
          },
        ],
        connectors: { available: 12, connected: 2, degraded: 0, syncRunning: 0 },
        capabilities: [
          { id: "crm.account.update", title: "Update CRM account", access: "operate" },
          { id: "knowledge.search", title: "Search knowledge", access: "read" },
        ],
        continuity: {
          freshness: "fresh",
          lastHydratedAt: "2026-11-24T10:00:00.000Z",
          contextAvailable: true,
        },
      },
    },
  };
}

export function mockPlatformGovernanceConsole(identity, headers, view) {
  if (!GOVERNANCE_CONSOLE_VIEWS.has(view)) {
    return { ok: false, status: 404, body: { error: "governance_view_not_found" } };
  }
  const auth = assertAdmin(identity);
  if (!auth.ok) return auth;
  const scope = scopeHeaders(headers, identity);
  if (!scope.ok) return scope;
  if (view === "observability") {
    return { ok: true, status: 200, body: buildGovernanceConsoleEvidence(identity, scope.tenantId, scope.workspaceId, view) };
  }
  return {
    ok: true,
    status: 200,
    body: buildGovernanceConsoleEvidence(identity, scope.tenantId, scope.workspaceId, view),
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

  if (pathname === "/api/v1/workspace/discovery" && method === "GET" && !search) {
    const result = mockPlatformWorkspaceDiscovery(identity, headers);
    if (!result.ok) return { handled: true, status: result.status, body: result.body };
    return { handled: true, status: result.status, body: result.body };
  }

  if (pathname === "/api/v1/govern/approvals" && method === "GET") {
    if (search) return { handled: true, status: 400, body: { error: "invalid_request" } };
    const result = mockPlatformApprovalQueue(identity, headers);
    if (!result.ok) return { handled: true, status: result.status, body: result.body };
    return { handled: true, status: result.status, body: result.body };
  }

  {
    const reviewPath = /^\/api\/v1\/govern\/approvals\/([^/]+)$/.exec(pathname);
    if (reviewPath && method === "GET") {
      const planId = decodeURIComponent(reviewPath[1]);
      const result = mockPlatformApprovalReview(identity, headers, planId);
      if (!result.ok) return { handled: true, status: result.status, body: result.body };
      return { handled: true, status: result.status, body: result.body };
    }
  }

  if (pathname === "/api/v1/access/grants" && method === "GET" && !search) {
    const result = mockPlatformAccessGrants(identity, headers);
    if (!result.ok) return { handled: true, status: result.status, body: result.body };
    return { handled: true, status: result.status, body: result.body };
  }

  if (pathname === "/api/v1/activation/runs" && method === "GET") {
    const result = mockPlatformActivationRuns(identity, headers);
    if (!result.ok) return { handled: true, status: result.status, body: result.body };
    return { handled: true, status: result.status, body: result.body };
  }

  if (pathname === "/api/v1/activation/sources" && method === "GET" && !search) {
    const result = mockPlatformActivationSources(identity, headers);
    if (!result.ok) return { handled: true, status: result.status, body: result.body };
    return { handled: true, status: result.status, body: result.body };
  }

  {
    const activationRunPath = /^\/api\/v1\/activation\/runs\/([^/]+)$/.exec(pathname);
    if (activationRunPath && method === "GET" && !search) {
      const runId = decodeURIComponent(activationRunPath[1]);
      const result = mockPlatformActivationRunDetail(identity, headers, runId);
      if (!result.ok) return { handled: true, status: result.status, body: result.body };
      return { handled: true, status: result.status, body: result.body };
    }
  }

  if (pathname === "/api/v1/marketplace/connections" && method === "GET") {
    const result = mockPlatformConnections(identity, headers);
    if (!result.ok) return { handled: true, status: result.status, body: result.body };
    return { handled: true, status: result.status, body: result.body };
  }

  {
    const connectionPath = /^\/api\/v1\/marketplace\/connections\/([^/]+)$/.exec(pathname);
    if (connectionPath && method === "GET") {
      const connectionId = decodeURIComponent(connectionPath[1]);
      const result = mockPlatformConnectionDetail(identity, headers, connectionId);
      if (!result.ok) return { handled: true, status: result.status, body: result.body };
      return { handled: true, status: result.status, body: result.body };
    }
  }

  {
    const consolePath = /^\/api\/v1\/governance-console\/([^/]+)$/.exec(pathname);
    if (consolePath && method === "GET" && !search) {
      const view = decodeURIComponent(consolePath[1]);
      const result = mockPlatformGovernanceConsole(identity, headers, view);
      if (!result.ok) return { handled: true, status: result.status, body: result.body };
      return { handled: true, status: result.status, body: result.body };
    }
  }

  if (pathname === "/api/v1/continuity-console" && method === "GET") {
    if (search) return { handled: true, status: 404, body: { error: "route_not_found" } };
    const result = mockPlatformContinuityConsole(identity, headers);
    if (!result.ok) return { handled: true, status: result.status, body: result.body };
    return { handled: true, status: result.status, body: result.body };
  }

  {
    const usagePath = /^\/api\/v1\/billing\/usage\/([^/]+)$/.exec(pathname);
    if (usagePath && method === "GET") {
      if (search) return { handled: true, status: 400, body: { error: "invalid_request" } };
      const result = mockPlatformBillingUsage(identity, headers, decodeURIComponent(usagePath[1]));
      if (!result.ok) return { handled: true, status: result.status, body: result.body };
      return { handled: true, status: result.status, body: result.body };
    }
  }

  if (pathname === "/api/v1/intelligence-console" && method === "GET") {
    if (search) return { handled: true, status: 400, body: { error: "invalid_request" } };
    const result = mockPlatformIntelligenceConsole(identity, headers);
    if (!result.ok) return { handled: true, status: result.status, body: result.body };
    return { handled: true, status: result.status, body: result.body };
  }

  if (pathname === "/api/v1/context-graph" && method === "GET") {
    if (search) return { handled: true, status: 400, body: { error: "invalid_request" } };
    const result = mockPlatformContextGraph(identity, headers);
    if (!result.ok) return { handled: true, status: result.status, body: result.body };
    return { handled: true, status: result.status, body: result.body };
  }

  if (pathname === "/api/v1/pipeline-console" && method === "GET") {
    if (search) return { handled: true, status: 400, body: { error: "invalid_request" } };
    const result = mockPlatformPipelineConsole(identity, headers);
    if (!result.ok) return { handled: true, status: result.status, body: result.body };
    return { handled: true, status: result.status, body: result.body };
  }

  {
    const pipelineRun = /^\/api\/v1\/pipeline-console\/runs\/([^/]+)$/.exec(pathname);
    if (pipelineRun && method === "GET") {
      if (search) return { handled: true, status: 400, body: { error: "invalid_request" } };
      const result = mockPlatformPipelineConsole(identity, headers, decodeURIComponent(pipelineRun[1]));
      if (!result.ok) return { handled: true, status: result.status, body: result.body };
      return { handled: true, status: result.status, body: result.body };
    }
  }

  if (pathname === "/api/v1/knowledge/documents" && method === "GET") {
    if (search) return { handled: true, status: 400, body: { error: "invalid_request" } };
    const result = mockPlatformKnowledgeDocuments(identity, headers);
    if (!result.ok) return { handled: true, status: result.status, body: result.body };
    return { handled: true, status: result.status, body: result.body };
  }

  if (pathname === "/api/v1/cognitive/memories" && method === "GET") {
    if (search) return { handled: true, status: 400, body: { error: "invalid_request" } };
    const result = mockPlatformCognitiveMemories(identity, headers);
    if (!result.ok) return { handled: true, status: result.status, body: result.body };
    return { handled: true, status: result.status, body: result.body };
  }

  if (pathname === "/api/v1/cognitive/twin/signals") {
    if (method !== "POST" || search) {
      return { handled: true, status: 405, body: { error: "method_not_allowed" } };
    }
    const result = mockPlatformTwinSignals(identity, headers);
    if (!result.ok) return { handled: true, status: result.status, body: result.body };
    return { handled: true, status: result.status, body: result.body };
  }

  if (pathname === "/api/v1/developers" && method === "GET") {
    if (search) return { handled: true, status: 400, body: { error: "invalid_request" } };
    const result = mockPlatformDeveloperConsole(identity, headers);
    if (!result.ok) return { handled: true, status: result.status, body: result.body };
    return { handled: true, status: result.status, body: result.body };
  }

  if (pathname === "/api/v1/mcp-inventory" && method === "GET") {
    if (search) return { handled: true, status: 400, body: { error: "invalid_request" } };
    const result = mockPlatformMcpInventory(identity, headers);
    if (!result.ok) return { handled: true, status: result.status, body: result.body };
    return { handled: true, status: result.status, body: result.body };
  }

  if (pathname === "/api/v1/onboarding/schema" && method === "GET") {
    if (search) return { handled: true, status: 400, body: { error: "invalid_request" } };
    const result = mockPlatformOnboardingSchema(identity, headers);
    if (!result.ok) return { handled: true, status: result.status, body: result.body };
    return { handled: true, status: result.status, body: result.body };
  }

  if (pathname === "/api/v1/knowledge/search" && method === "GET") {
    const params = new URLSearchParams(search.startsWith("?") ? search.slice(1) : search);
    if ([...params.keys()].some((key) => key !== "q" && key !== "limit")) {
      return {
        handled: true,
        status: 400,
        body: {
          error: "invalid_request",
          message: "Provide q (1–1000 characters) and an optional limit from 1 to 100.",
        },
      };
    }
    const result = mockPlatformKnowledgeSearch(
      identity,
      headers,
      params.get("q") ?? "",
      params.get("limit")
    );
    if (!result.ok) return { handled: true, status: result.status, body: result.body };
    return { handled: true, status: result.status, body: result.body };
  }

  return { handled: false };
}