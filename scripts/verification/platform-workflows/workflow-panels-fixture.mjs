import { createHash, randomUUID } from "node:crypto";
import { readFileSync } from "node:fs";
const states = new Map();
const now = "2026-11-10T12:00:00.000Z";
const hash = (x) => createHash("sha256").update(JSON.stringify(x)).digest("hex");
const developerFixture = JSON.parse(
  readFileSync(new URL("./developer-console-fixture-contract.json", import.meta.url), "utf8")
);
function reply(res, status, value) {
  res.writeHead(status, { "content-type": "application/json" });
  res.end(JSON.stringify(value));
  return true;
}
async function body(req) {
  let raw = "";
  for await (const x of req) raw += x;
  return JSON.parse(raw || "{}");
}
function init(scope) {
  const { tenantId, workspaceId, principalId } = scope;
  return {
    pipeline: {
      version: "pipeline-console.v1",
      scope,
      observedAt: now,
      workflow: {
        id: "normalization",
        revision: 0,
        enabled: true,
        pendingIntakeCount: 1,
        deliveryUnconfirmedCount: 0,
        updatedAt: null,
        updatedBy: null,
      },
      runs: [
        {
          id: "pr_" + "a".repeat(64),
          traceId: "fixture-intake-trace",
          source: "hubspot-fixture",
          sourceType: "webhook",
          runsAs: principalId,
          bindingId: null,
          firstObservedAt: now,
          lastObservedAt: now,
          latestStage: "sectorize",
          latestObservation: "processed",
          checkpointCount: 8,
          errorCount: 0,
        },
      ],
      steps: [
        {
          id: "checkpoint-fixture",
          runId: "pr_" + "a".repeat(64),
          stage: "sectorize",
          attempt: 1,
          observation: "processed",
          observedAt: now,
          durationMs: 15,
        },
      ],
      truncated: false,
    },
    graph: {
      version: "context-graph.v1",
      scope,
      observedAt: now,
      nodes: [
        {
          id: "company-fixture",
          label: "Fixture Company",
          type: "company",
          version: 1,
          source: "hubspot-fixture",
          admittedAt: now,
          evidenceRef: "intake:" + "b".repeat(64),
        },
        {
          id: "work-fixture",
          label: "Fixture Work",
          type: "work",
          version: 1,
          source: "spine-fixture",
          admittedAt: now,
          evidenceRef: "intake:" + "c".repeat(64),
        },
      ],
      edges: [
        {
          id: "edge-fixture",
          from: "work-fixture",
          to: "company-fixture",
          relation: "concerns",
          observedAt: now,
        },
      ],
      truncated: false,
    },
    intelligence: {
      version: "intelligence-console.v1",
      scope,
      observedAt: now,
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
      routes: [
        {
          id: "fixture-route",
          provider: "fixture-provider",
          model: "fixture-model",
          contextWindow: 32000,
          admitted: false,
        },
      ],
      routesTruncated: false,
      memoryProvider: {
        id: "supermemory",
        configured: true,
        scope: "tenant_workspace_user",
        canonicalAuthority: false,
      },
      previews: [],
    },
    policy: {
      source: "default",
      id: "pol_fixture",
      version: "default",
      hash: "d".repeat(64),
      approvalRiskThreshold: "medium",
      approvalReversibilities: ["irreversible"],
      blockedCapabilityIds: [],
      approverRoles: ["Owner", "Admin"],
      decisionTtlSeconds: 600,
      evidenceRequirements: ["independent_readback"],
    },
    policyChanges: [],
    tenants: [
      {
        id: tenantId,
        name: "Fixture operator organization",
        slug: "fixture-operator",
        plan: "team",
        status: "active",
        workspaceCount: 1,
        memberCount: 2,
        updatedAt: now,
        revision: "e".repeat(64),
      },
    ],
    releases: [
      {
        id: "dep_fixture",
        service: "gateway",
        environment: "development",
        version: "fixture-artifact",
        commit: "abc123",
        status: "failed",
        provider: "fixture-provider",
        createdAt: now,
        updatedAt: now,
        revision: "f".repeat(64),
        review: null,
      },
    ],
    incidents: [],
    events: [],
    checks: [],
    hooks: [],
    deliveries: [],
  };
}
export async function handleWorkflowPanels(req, res, url, { tenant, workspaceId, user, role }) {
  const path = url.pathname;
  if (
    ![
      "/api/v1/pipeline-console",
      "/api/v1/governance-console",
      "/api/v1/context-graph",
      "/api/v1/control-console",
      "/api/v1/intelligence-console",
      "/api/v1/developers",
    ].some((p) => path === p || path.startsWith(p + "/"))
  )
    return false;
  if (req.headers["x-expected-workspace-id"] !== workspaceId)
    return reply(res, 409, { error: "workspace_changed" });
  if (role !== "admin") return reply(res, 403, { error: "forbidden" });
  const scope = { tenantId: tenant, workspaceId, principalId: user },
    key = JSON.stringify(scope);
  if (!states.has(key)) states.set(key, init(scope));
  const s = states.get(key);
  if (path.startsWith("/api/v1/pipeline-console")) {
    if (req.method === "PUT") {
      const b = await body(req);
      if (b.revision !== s.pipeline.workflow.revision) return reply(res, 409, {});
      s.pipeline.workflow = {
        ...s.pipeline.workflow,
        enabled: b.enabled,
        revision: b.revision + 1,
        updatedAt: now,
        updatedBy: user,
      };
      return reply(res, 200, { accepted: true, revision: b.revision + 1 });
    }
    return reply(res, 200, s.pipeline);
  }
  if (path === "/api/v1/context-graph") return reply(res, 200, s.graph);
  if (path.startsWith("/api/v1/governance-console/")) {
    const view = path.split("/").at(-1);
    if (req.method === "PUT") {
      const b = await body(req);
      if (b.expectedPolicyId !== s.policy.id || b.expectedPolicyHash !== s.policy.hash)
        return reply(res, 409, {});
      const previous = s.policy.id;
      s.policy = {
        ...s.policy,
        ...{
          decisionTtlSeconds: b.decisionTtlSeconds,
          approverRoles: b.approverRoles,
          blockedCapabilityIds: b.blockedCapabilityIds,
        },
        source: "persisted",
        id: "pol_" + randomUUID(),
        version: "console-" + (s.policyChanges.length + 1),
        hash: hash(b),
      };
      s.policyChanges.unshift({
        id: "pch_" + randomUUID(),
        policyId: s.policy.id,
        previousPolicyId: previous,
        version: s.policy.version,
        changedBy: user,
        changedAt: now,
        reason: b.reason,
      });
      return reply(res, 200, { accepted: true, policyId: s.policy.id, version: s.policy.version });
    }
    const outcome = {
      scope: { tenantId: tenant, workspaceId },
      execution_plan_id: "xpl_console_fixture",
      governance_decision_id: "gvd_fixture",
      plan_hash: "a".repeat(64),
      work_id: "work-fixture",
      decision: null,
      history: [],
      execution: null,
      complete: false,
    };
    const rows =
      view === "policies"
        ? []
        : [
            {
              planId: "xpl_console_fixture",
              capabilityId: "crm.company.update",
              risk: "medium",
              requestedAt: now,
              correlationId: "fixture-governance-correlation",
              policyDecision: "approval_required",
              policySnapshotId: s.policy.id,
              outcome,
            },
          ];
    return reply(res, 200, {
      version: "governance-console.v1",
      scope,
      view,
      asOf: now,
      rows,
      truncated: false,
      counts: {
        sampleSize: rows.length,
        policyBlocked: 0,
        awaitingReview: rows.length,
        approved: 0,
        rejected: 0,
        claimed: 0,
        receipts: 0,
        unreceiptedClaims: 0,
        independentlyVerified: 0,
      },
      ...(view === "policies" ? { policy: s.policy, policyChanges: s.policyChanges } : {}),
    });
  }
  if (path.startsWith("/api/v1/intelligence-console")) {
    if (req.method === "PUT") {
      const b = await body(req);
      if (b.revision !== s.intelligence.control.revision) return reply(res, 409, {});
      s.intelligence.control = {
        revision: b.revision + 1,
        updatedAt: now,
        updatedBy: user,
        policy: b.policy,
      };
      s.intelligence.routes[0].admitted = b.policy.routing.enabled;
      return reply(res, 200, { accepted: true, revision: b.revision + 1 });
    }
    if (req.method === "POST") {
      const b = await body(req);
      const item = {
        id: "ipr_" + hash(b),
        createdAt: now,
        policyRevision: s.intelligence.control.revision,
        intent: b.contributor ? "agent-reasoning" : "chat",
        contributor: b.contributor,
        promptHash: hash(b.prompt),
        promptCharacters: b.prompt.length,
        contextCharacters: b.context.length,
        disposition: s.intelligence.control.policy.routing.enabled ? "eligible" : "blocked",
        reason: "Fixture route policy evaluation",
        routeId: "fixture-route",
        providerId: "fixture-provider",
        modelId: "fixture-model",
        inferencePerformed: false,
      };
      s.intelligence.previews.unshift(item);
      return reply(res, 200, { accepted: true, id: item.id });
    }
    return reply(res, 200, s.intelligence);
  }
  if (path.startsWith("/api/v1/control-console/")) {
    if (user !== "local-operator") return reply(res, 403, { error: "platform_operator_required" });
    const view = path.split("/").at(-1);
    if (req.method === "POST") {
      const b = await body(req);
      let targetId = b.targetId;
      if (b.operation === "rename_tenant") {
        const row = s.tenants.find((x) => x.id === b.targetId);
        if (!row || row.revision !== b.expectedRevision) return reply(res, 409, {});
        row.name = b.name;
        row.revision = hash(b);
        row.updatedAt = now;
      }
      if (b.operation === "create_incident") {
        targetId = "inc_" + randomUUID();
        s.incidents.unshift({
          id: targetId,
          tenantId: b.tenantId,
          title: b.title,
          severity: b.severity,
          state: "open",
          revision: 1,
          createdBy: user,
          createdAt: now,
          updatedBy: user,
          updatedAt: now,
        });
      }
      if (b.operation === "transition_incident") {
        const row = s.incidents.find((x) => x.id === b.targetId);
        if (!row || row.revision !== b.expectedRevision) return reply(res, 409, {});
        row.state = b.state;
        row.revision++;
        row.updatedAt = now;
      }
      if (b.operation === "review_release") {
        const row = s.releases.find((x) => x.id === b.targetId);
        if (!row || row.revision !== b.expectedRevision) return reply(res, 409, {});
        row.review = {
          verdict: b.verdict,
          revision: row.revision,
          by: user,
          at: now,
          reason: b.reason,
        };
      }
      const event = {
        id: "pce_" + randomUUID(),
        operation: b.operation,
        targetId,
        actorId: user,
        at: now,
        reason: b.reason,
      };
      s.events.unshift(event);
      return reply(res, 200, { accepted: true, eventId: event.id, targetId });
    }
    return reply(res, 200, {
      version: "control-console.v1",
      scope,
      view,
      observedAt: now,
      authority: {
        role: "operator",
        grantedAt: now,
        grantedBy: "fixture-reviewed-admin",
        expiresAt: null,
      },
      tenants: view === "tenants" ? s.tenants : [],
      releases: view === "releases" ? s.releases : [],
      incidents: view === "incidents" ? s.incidents : [],
      events: s.events.filter(
        (e) =>
          view === "access" ||
          (view === "tenants" && e.operation === "rename_tenant") ||
          (view === "releases" && e.operation === "review_release") ||
          (view === "incidents" && e.operation.includes("incident"))
      ),
      truncated: false,
    });
  }
  if (path.startsWith("/api/v1/developers")) {
    const minimal = {
      scope: { tenantId: tenant, workspaceId },
      coverage: "console_api_checks",
      asOf: now,
      operations: [
        {
          operationId: "session_actor",
          label: "Current identity and workspace",
          method: "GET",
          path: "/api/v1/workbench/actor",
        },
      ],
      requests: s.checks,
      usage: {
        since: "2026-11-09T12:00:00Z",
        requests: s.checks.length,
        completed: s.checks.length,
        errors: 0,
        averageDurationMs: s.checks.length ? 5 : null,
      },
      webhookRuntime: {
        available: true,
        allowedOrigins: ["https://receiver.fixture.example"],
        eventTypes: ["developer.check.completed"],
      },
      webhooks: s.hooks,
      deliveries: s.deliveries,
    };
    if (req.method === "GET") return reply(res, 200, minimal);
    const b = await body(req);
    if (path.endsWith("/checks")) {
      const check = {
        id: "dck_" + randomUUID(),
        actorId: user,
        operationId: b.operationId,
        method: "GET",
        path: "/api/v1/workbench/actor",
        state: "completed",
        statusCode: 200,
        durationMs: 5,
        createdAt: now,
        completedAt: now,
      };
      s.checks.unshift(check);
      for (const hook of s.hooks.filter((h) => h.state === "active"))
        s.deliveries.unshift({
          id: "ddl_" + randomUUID(),
          eventId: "dce_" + check.id,
          endpointId: hook.id,
          payloadSha256: "a".repeat(64),
          state: "delivered",
          attempts: 1,
          createdAt: now,
          deliveredAt: now,
          receiptVerified: true,
          lastError: null,
        });
      return reply(res, 200, {
        scope: minimal.scope,
        check,
        replayed: false,
        result: { actor_id: user, workspace_id: workspaceId },
      });
    }
    if (path.endsWith("/webhooks")) {
      const webhook = {
        id: "dwh_" + randomUUID(),
        name: b.name,
        url: b.url,
        eventType: "developer.check.completed",
        state: "paused",
        revision: 1,
        createdAt: now,
        updatedAt: now,
        signingConfigured: true,
      };
      s.hooks.unshift(webhook);
      return reply(res, 200, { scope: minimal.scope, webhook });
    }
    if (req.method === "PATCH") {
      const hook = s.hooks.find((h) => path.endsWith(h.id));
      if (!hook || hook.revision !== b.revision) return reply(res, 409, {});
      hook.state = b.state;
      hook.revision++;
      return reply(res, 200, { scope: minimal.scope, webhook: hook });
    }
  }
  return reply(res, 404, {});
}
