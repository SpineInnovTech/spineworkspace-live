import { Router, type IRouter, type Request, type Response } from "express";
import { and, desc, eq, inArray } from "drizzle-orm";
import { db, mobilePushTokensTable } from "@workspace/db";
import {
  GetMobileApprovalReviewResponse,
  GetMobileConnectionsResponse,
  GetMobileGovernedWorkResponse,
  GetMobilePushSubscriptionResponse,
  GetMobileWorkspaceSummaryResponse,
  HandleGatewayApprovalWebhookBody,
  HandleGatewayApprovalWebhookResponse,
  RegisterMobilePushTokenBody,
  RegisterMobilePushTokenResponse,
  SendMobileTestPushAlertBody,
  SendMobileTestPushAlertResponse,
  SubmitMobileApprovalDecisionBody,
  SubmitMobileApprovalDecisionResponse,
  UnregisterMobilePushTokenResponse,
  type ApprovalReviewItem,
  type GovernedWorkItem,
  type MobileConnection,
  type MobileConnectionsResponse,
} from "@workspace/api-zod";
import {
  callGateway,
  classifyGatewayFailure,
  CORRELATION_HEADER,
  correlationIdFor,
  resolveGatewayBase,
  type OperationalStateKind,
} from "../lib/gateway";
import {
  buildTestApprovalPlanId,
  isTestApprovalPlanId,
  isValidExpoPushToken,
  normalizeMinRisk,
  riskMatchesThreshold,
  sendExpoPushMessages,
  verifyWebhookSecret,
  type ExpoPushMessage,
} from "../lib/expoPush";
import {
  processPendingPushReceipts,
  recordExpoPushTickets,
} from "../lib/pushReceipts";

const router: IRouter = Router();

const PLAN_ID_REGEX = /^xpl_[\w-]{1,150}$/;
const CONNECTION_SOURCES = [
  "organization_installation",
  "managed_intent",
  "tenant_connection",
  "mcp_server",
] as const;

function applyNoStoreHeaders(res: Response, correlationId: string) {
  res.setHeader("Cache-Control", "private, no-store");
  res.setHeader("Vary", "Authorization, Cookie");
  res.setHeader(CORRELATION_HEADER, correlationId);
}

function requireMobileAuth(req: Request, res: Response, correlationId: string): boolean {
  applyNoStoreHeaders(res, correlationId);
  if (!req.isAuthenticated()) {
    res.status(401).json({
      error: "Sign in to review SpineWorkspace connections and governed work.",
      code: "authentication_required",
    });
    return false;
  }
  return true;
}

function asRecord(value: unknown): Record<string, unknown> | null {
  return value !== null && typeof value === "object" && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : null;
}

function safeText(value: unknown, max = 300): string | null {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  return trimmed.length > 0 && trimmed.length <= max ? trimmed : null;
}

function projectConnections(
  payload: unknown,
  viewerId: string,
): {
  connections: MobileConnection[];
  sources: MobileConnectionsResponse["sources"];
} | null {
  const root = asRecord(payload);
  if (!root || !Array.isArray(root.connections)) return null;
  const rawSources = asRecord(root.sources);
  const sources: MobileConnectionsResponse["sources"] = {
    organization_installation:
      rawSources?.organization_installation === "available"
        ? "available"
        : "unavailable",
    managed_intent:
      rawSources?.managed_intent === "available" ? "available" : "unavailable",
    tenant_connection:
      rawSources?.tenant_connection === "available"
        ? "available"
        : "unavailable",
    mcp_server:
      rawSources?.mcp_server === "available" ? "available" : "unavailable",
  };

  const connections: MobileConnection[] = [];
  for (const item of root.connections.slice(0, 200)) {
    const row = asRecord(item);
    if (!row) continue;
    const id = safeText(row.id, 300);
    const providerKey = safeText(row.providerKey, 200);
    if (!id || !providerKey) continue;
    const source = CONNECTION_SOURCES.includes(row.source as (typeof CONNECTION_SOURCES)[number])
      ? (row.source as MobileConnection["source"])
      : "tenant_connection";
    const ownershipMode =
      row.ownershipMode === "host_managed" ? "host_managed" : "platform_managed";
    const subject = row.subject === "organization" ? "organization" : "user";
    const broker = (
      ["composio", "vercel_connect", "nango", "host", "legacy"] as const
    ).includes(row.broker as MobileConnection["broker"])
      ? (row.broker as MobileConnection["broker"])
      : "legacy";
    const status = (
      ["pending", "active", "degraded", "disabled", "revoked"] as const
    ).includes(row.status as MobileConnection["status"])
      ? (row.status as MobileConnection["status"])
      : "pending";
    const verification = (["readback", "runtime", "none"] as const).includes(
      row.verification as MobileConnection["verification"],
    )
      ? (row.verification as MobileConnection["verification"])
      : "none";
    const grantedScopes = Array.isArray(row.grantedScopes)
      ? row.grantedScopes
          .map((s) => safeText(s, 200))
          .filter((s): s is string => s !== null)
      : null;

    connections.push({
      id,
      source,
      ownershipMode,
      subject,
      broker,
      providerKey,
      grantedScopes,
      status,
      verification,
      lastVerifiedAt: safeText(row.lastVerifiedAt, 60),
      updatedAt: safeText(row.updatedAt, 60) ?? new Date().toISOString(),
      yours: row.subject === "user" && row.actorId === viewerId,
    });
  }

  return { connections, sources };
}

function projectWorkItems(payload: unknown): GovernedWorkItem[] {
  const root = asRecord(payload);
  const list = Array.isArray(payload)
    ? payload
    : Array.isArray(root?.items)
      ? root.items
      : Array.isArray(root?.work)
        ? root.work
        : Array.isArray(root?.data)
          ? root.data
          : [];
  const items: GovernedWorkItem[] = [];
  for (const raw of list.slice(0, 100)) {
    const row = asRecord(raw);
    if (!row) continue;
    const id = safeText(row.id ?? row.work_id ?? row.workId, 200);
    const title = safeText(row.title ?? row.name, 300);
    if (!id || !title) continue;
    items.push({
      id,
      title,
      objective: safeText(row.objective ?? row.description, 500),
      status: safeText(row.ui_status ?? row.status, 60) ?? "in_progress",
      priority: safeText(row.priority, 40),
      department: safeText(row.department ?? row.domain, 80),
      allocation: safeText(row.allocation ?? row.assignee_kind, 40),
      evidenceCount:
        typeof row.evidenceCount === "number"
          ? row.evidenceCount
          : Array.isArray(row.evidence)
            ? row.evidence.length
            : 0,
      updatedAt:
        safeText(row.updatedAt ?? row.updated_at ?? row.createdAt, 60) ??
        new Date().toISOString(),
    });
  }
  return items;
}

function projectApprovalItem(raw: unknown): ApprovalReviewItem | null {
  const row = asRecord(raw);
  if (!row) return null;
  const planId = safeText(row.planId ?? row.plan_id ?? row.id, 180);
  const capabilityId = safeText(row.capabilityId ?? row.capability_id, 200);
  if (!planId || !capabilityId) return null;
  const rawEffects = Array.isArray(row.effects) ? row.effects : [];
  const effects = rawEffects
    .map((e) => {
      const rec = asRecord(e);
      if (!rec) return null;
      const operation = safeText(rec.operation, 60);
      const targetType = safeText(rec.targetType ?? rec.target_type, 100);
      const description = safeText(rec.description, 1000);
      if (!operation || !targetType || !description) return null;
      return {
        operation,
        targetType,
        targetId: safeText(rec.targetId ?? rec.target_id, 200),
        description,
      };
    })
    .filter((e): e is NonNullable<typeof e> => e !== null);

  return {
    planId,
    planHash: safeText(row.planHash ?? row.plan_hash, 128),
    capabilityId,
    toolCapabilityId:
      safeText(row.toolCapabilityId ?? row.tool_capability_id, 200) ??
      capabilityId,
    risk: safeText(row.risk, 40) ?? "medium",
    reversibility: safeText(row.reversibility, 40) ?? "reversible",
    status: safeText(row.status, 40) ?? "pending",
    createdAt:
      safeText(row.createdAt ?? row.created_at, 60) ?? new Date().toISOString(),
    effects,
  };
}

function projectApprovals(payload: unknown): ApprovalReviewItem[] {
  const root = asRecord(payload);
  const list = Array.isArray(payload)
    ? payload
    : Array.isArray(root?.approvals)
      ? root.approvals
      : Array.isArray(root?.items)
        ? root.items
        : Array.isArray(root?.data)
          ? root.data
          : [];
  return list
    .slice(0, 100)
    .map((item) => projectApprovalItem(item))
    .filter((item): item is ApprovalReviewItem => item !== null);
}

router.get("/mobile/workspace/summary", async (req: Request, res: Response) => {
  const correlationId = correlationIdFor(req);
  if (!requireMobileAuth(req, res, correlationId)) return;

  const gatewayBase = resolveGatewayBase();
  const now = new Date().toISOString();

  if (!gatewayBase) {
    res.json(
      GetMobileWorkspaceSummaryResponse.parse({
        state: "unavailable",
        message: "Gateway URL is not configured in this environment.",
        asOf: now,
        gateway: {
          configured: false,
          reachable: false,
          baseUrl: null,
          latencyMs: null,
          httpStatus: null,
          checkedAt: now,
        },
        authority: {
          userId: req.user!.id,
          workspaceBound: false,
          role: null,
          tenantId: null,
          workspaceId: null,
          boundaryNote:
            "Authenticated identity does not automatically grant tenant or administrator privileges. Workspace authority is issued exclusively by the Spine Gateway.",
        },
        counts: {
          connections: null,
          activeConnections: null,
          workItems: null,
          pendingApprovals: null,
        },
      }),
    );
    return;
  }

  const gatewayAuth = req.header("x-gateway-authorization") ?? null;
  const [healthRes, connRes, workRes, approvalsRes] = await Promise.all([
    callGateway({
      baseUrl: gatewayBase,
      path: "/health",
      correlationId,
      timeoutMs: 5000,
    }),
    callGateway({
      baseUrl: gatewayBase,
      path: "/api/v1/integration-manager/connection-registry",
      correlationId,
      gatewayAuthHeader: gatewayAuth,
      timeoutMs: 6000,
    }),
    callGateway({
      baseUrl: gatewayBase,
      path: "/api/v1/spine/work",
      correlationId,
      gatewayAuthHeader: gatewayAuth,
      timeoutMs: 6000,
    }),
    callGateway({
      baseUrl: gatewayBase,
      path: "/api/v1/govern/approvals",
      correlationId,
      gatewayAuthHeader: gatewayAuth,
      timeoutMs: 6000,
    }),
  ]);

  const reachable = healthRes.status !== null;
  let state: OperationalStateKind = "unbound";
  let message =
    "Connected to Spine Gateway. Pair a workspace grant to inspect live tenant connections and governed work.";
  let workspaceBound = false;
  let connectionsCount: number | null = null;
  let activeConnectionsCount: number | null = null;
  let workItemsCount: number | null = null;
  let pendingApprovalsCount: number | null = null;

  if (!reachable) {
    state = "unavailable";
    message = "The Spine Gateway could not be reached from this environment.";
  } else if (connRes.ok) {
    const projected = projectConnections(connRes.body, req.user!.id);
    if (projected) {
      workspaceBound = true;
      connectionsCount = projected.connections.length;
      activeConnectionsCount = projected.connections.filter(
        (c) => c.status === "active",
      ).length;
      state = projected.connections.length > 0 ? "ok" : "zero";
      message =
        projected.connections.length > 0
          ? "Live Gateway workspace data verified."
          : "Gateway workspace bound with zero registered connections.";
    }
  } else if (connRes.status === 403) {
    state = "denied";
    message =
      "Authenticated, but the Spine Gateway refused workspace access for your current role.";
  } else if (connRes.status === 401) {
    state = "unbound";
    message =
      "Signed in to SpineWorkspace. Gateway requires an active workspace grant for tenant data.";
  } else {
    state = "unavailable";
    message = `Spine Gateway responded with status ${connRes.status ?? "unreachable"}.`;
  }

  if (workRes.ok) {
    workItemsCount = projectWorkItems(workRes.body).length;
  }
  if (approvalsRes.ok) {
    pendingApprovalsCount = projectApprovals(approvalsRes.body).length;
  }

  res.json(
    GetMobileWorkspaceSummaryResponse.parse({
      state,
      message,
      asOf: now,
      gateway: {
        configured: true,
        reachable,
        baseUrl: gatewayBase,
        latencyMs: healthRes.latencyMs,
        httpStatus: healthRes.status,
        checkedAt: now,
      },
      authority: {
        userId: req.user!.id,
        workspaceBound,
        role: null,
        tenantId: null,
        workspaceId: null,
        boundaryNote:
          "Authenticated identity does not automatically grant tenant or administrator privileges. Workspace authority is issued exclusively by the Spine Gateway.",
      },
      counts: {
        connections: connectionsCount,
        activeConnections: activeConnectionsCount,
        workItems: workItemsCount,
        pendingApprovals: pendingApprovalsCount,
      },
    }),
  );
});

router.get("/mobile/connections", async (req: Request, res: Response) => {
  const correlationId = correlationIdFor(req);
  if (!requireMobileAuth(req, res, correlationId)) return;

  const gatewayBase = resolveGatewayBase();
  const now = new Date().toISOString();
  const emptySources: MobileConnectionsResponse["sources"] = {
    organization_installation: "unavailable",
    managed_intent: "unavailable",
    tenant_connection: "unavailable",
    mcp_server: "unavailable",
  };

  if (!gatewayBase) {
    res.json(
      GetMobileConnectionsResponse.parse({
        state: "unavailable",
        source: "gateway",
        message: "Gateway URL is not configured.",
        asOf: now,
        gatewayBase: null,
        connections: [],
        sources: emptySources,
      }),
    );
    return;
  }

  const upstream = await callGateway({
    baseUrl: gatewayBase,
    path: "/api/v1/integration-manager/connection-registry",
    correlationId,
    gatewayAuthHeader: req.header("x-gateway-authorization") ?? null,
    timeoutMs: 8000,
  });

  if (!upstream.ok) {
    const failure = classifyGatewayFailure(upstream.status);
    res.json(
      GetMobileConnectionsResponse.parse({
        state: failure.state,
        source: "gateway",
        message: failure.message,
        asOf: now,
        gatewayBase,
        connections: [],
        sources: emptySources,
      }),
    );
    return;
  }

  const projected = projectConnections(upstream.body, req.user!.id);
  if (!projected) {
    res.json(
      GetMobileConnectionsResponse.parse({
        state: "unavailable",
        source: "gateway",
        message: "Gateway returned an unexpected connection registry payload.",
        asOf: now,
        gatewayBase,
        connections: [],
        sources: emptySources,
      }),
    );
    return;
  }

  res.json(
    GetMobileConnectionsResponse.parse({
      state: projected.connections.length > 0 ? "ok" : "zero",
      source: "gateway",
      message:
        projected.connections.length > 0
          ? `${projected.connections.length} authoritative workspace connections loaded from Gateway.`
          : "No connections are registered for this workspace yet.",
      asOf: now,
      gatewayBase,
      connections: projected.connections,
      sources: projected.sources,
    }),
  );
});

router.get("/mobile/governed-work", async (req: Request, res: Response) => {
  const correlationId = correlationIdFor(req);
  if (!requireMobileAuth(req, res, correlationId)) return;

  const gatewayBase = resolveGatewayBase();
  const now = new Date().toISOString();

  if (!gatewayBase) {
    res.json(
      GetMobileGovernedWorkResponse.parse({
        state: "unavailable",
        source: "gateway",
        message: "Gateway URL is not configured.",
        asOf: now,
        gatewayBase: null,
        workItems: [],
        approvals: [],
      }),
    );
    return;
  }

  const gatewayAuth = req.header("x-gateway-authorization") ?? null;
  const [workRes, approvalsRes] = await Promise.all([
    callGateway({
      baseUrl: gatewayBase,
      path: "/api/v1/spine/work",
      correlationId,
      gatewayAuthHeader: gatewayAuth,
      timeoutMs: 8000,
    }),
    callGateway({
      baseUrl: gatewayBase,
      path: "/api/v1/govern/approvals",
      correlationId,
      gatewayAuthHeader: gatewayAuth,
      timeoutMs: 8000,
    }),
  ]);

  if (!workRes.ok && !approvalsRes.ok) {
    const primaryStatus = approvalsRes.status ?? workRes.status;
    const failure = classifyGatewayFailure(primaryStatus);
    res.json(
      GetMobileGovernedWorkResponse.parse({
        state: failure.state,
        source: "gateway",
        message: failure.message,
        asOf: now,
        gatewayBase,
        workItems: [],
        approvals: [],
      }),
    );
    return;
  }

  const workItems = workRes.ok ? projectWorkItems(workRes.body) : [];
  const approvals = approvalsRes.ok ? projectApprovals(approvalsRes.body) : [];
  const total = workItems.length + approvals.length;

  res.json(
    GetMobileGovernedWorkResponse.parse({
      state: total > 0 ? "ok" : "zero",
      source: "gateway",
      message:
        total > 0
          ? `Loaded ${approvals.length} pending approvals and ${workItems.length} governed work items.`
          : "No governed work items or pending approvals in this workspace.",
      asOf: now,
      gatewayBase,
      workItems,
      approvals,
    }),
  );
});

router.get(
  "/mobile/governed-work/approvals/:planId",
  async (req: Request, res: Response) => {
    const correlationId = correlationIdFor(req);
    if (!requireMobileAuth(req, res, correlationId)) return;

    const planId = String(req.params.planId ?? "");
    if (!PLAN_ID_REGEX.test(planId)) {
      res.status(400).json({
        error: "Invalid approval plan identifier.",
        code: "invalid_plan_id",
      });
      return;
    }

    const now = new Date().toISOString();
    if (isTestApprovalPlanId(planId)) {
      res.json(
        GetMobileApprovalReviewResponse.parse({
          state: "ok",
          source: "test_alert",
          message:
            "Test approval alert verified. Lock-screen deep-link routing is working cleanly.",
          asOf: now,
          review: {
            planId,
            planHash: null,
            capabilityId: "spine.notifications.test_alert",
            toolCapabilityId: "spine.notifications.verify_delivery",
            risk: "high",
            reversibility: "reversible",
            status: "test",
            createdAt: now,
            effects: [
              {
                operation: "verify",
                targetType: "mobile_notification",
                targetId: req.user!.id,
                description:
                  "Simulated high-risk approval alert to confirm lock-screen delivery and approval screen routing. No Spine Gateway action will be executed.",
              },
            ],
          },
        }),
      );
      return;
    }

    const gatewayBase = resolveGatewayBase();
    if (!gatewayBase) {
      res.json(
        GetMobileApprovalReviewResponse.parse({
          state: "unavailable",
          source: "gateway",
          message: "Gateway URL is not configured.",
          asOf: now,
          review: null,
        }),
      );
      return;
    }

    const upstream = await callGateway({
      baseUrl: gatewayBase,
      path: `/api/v1/govern/approvals/${encodeURIComponent(planId)}`,
      correlationId,
      gatewayAuthHeader: req.header("x-gateway-authorization") ?? null,
      timeoutMs: 8000,
    });

    if (!upstream.ok) {
      const failure = classifyGatewayFailure(upstream.status);
      res.json(
        GetMobileApprovalReviewResponse.parse({
          state: failure.state,
          source: "gateway",
          message: failure.message,
          asOf: now,
          review: null,
        }),
      );
      return;
    }

    const bodyRecord = asRecord(upstream.body);
    const review = projectApprovalItem(bodyRecord?.review ?? upstream.body);
    res.json(
      GetMobileApprovalReviewResponse.parse({
        state: review ? "ok" : "unavailable",
        source: "gateway",
        message: review
          ? "Read-only approval plan projection loaded from Gateway."
          : "Gateway returned an invalid approval plan payload.",
        asOf: now,
        review,
      }),
    );
  },
);

router.post(
  "/mobile/governed-work/approvals/:planId/:action",
  async (req: Request, res: Response) => {
    const correlationId = correlationIdFor(req);
    if (!requireMobileAuth(req, res, correlationId)) return;

    const planId = String(req.params.planId ?? "");
    const action = String(req.params.action ?? "");
    if (!PLAN_ID_REGEX.test(planId) || (action !== "approve" && action !== "reject")) {
      res.status(400).json({
        error: "Invalid approval plan identifier or decision action.",
        code: "invalid_approval_action",
      });
      return;
    }

    if (isTestApprovalPlanId(planId)) {
      res.status(400).json({
        error:
          "Test alert previews are read-only and cannot be submitted to the Spine Gateway.",
        code: "test_plan_read_only",
      });
      return;
    }

    const parsedBody = SubmitMobileApprovalDecisionBody.safeParse(req.body ?? {});
    if (!parsedBody.success) {
      res.status(400).json({
        error: "Invalid approval decision payload.",
        code: "invalid_request_body",
      });
      return;
    }

    const gatewayBase = resolveGatewayBase();
    if (!gatewayBase) {
      res.status(502).json({
        error: "Gateway URL is not configured.",
        code: "gateway_unconfigured",
      });
      return;
    }

    const upstream = await callGateway({
      baseUrl: gatewayBase,
      path: `/api/v1/govern/approvals/${encodeURIComponent(planId)}/${action}`,
      method: "POST",
      correlationId,
      gatewayAuthHeader: req.header("x-gateway-authorization") ?? null,
      body: parsedBody.data,
      timeoutMs: 10000,
    });

    if (!upstream.ok) {
      const status =
        upstream.status === 401 || upstream.status === 403 ? upstream.status : 502;
      const failure = classifyGatewayFailure(upstream.status);
      res.status(status).json({
        error: failure.message,
        code: failure.state,
      });
      return;
    }

    res.json(
      SubmitMobileApprovalDecisionResponse.parse({
        ok: true,
        planId,
        action,
        message: `Gateway recorded ${action} decision for ${planId}.`,
      }),
    );
  },
);

router.get("/mobile/push-tokens", async (req: Request, res: Response) => {
  const correlationId = correlationIdFor(req);
  if (!requireMobileAuth(req, res, correlationId)) return;

  const rows = await db
    .select()
    .from(mobilePushTokensTable)
    .where(eq(mobilePushTokensTable.userId, req.user!.id))
    .orderBy(desc(mobilePushTokensTable.updatedAt));

  const activeRows = rows.filter((row) => row.enabled);
  const primaryMinRisk = normalizeMinRisk(activeRows[0]?.minRisk ?? rows[0]?.minRisk);

  res.json(
    GetMobilePushSubscriptionResponse.parse({
      enabled: activeRows.length > 0,
      minRisk: primaryMinRisk,
      registeredDevices: activeRows.length,
      tokens: rows.map((row) => ({
        id: row.id,
        expoPushToken: row.expoPushToken,
        platform:
          row.platform === "ios" || row.platform === "android"
            ? row.platform
            : "web",
        deviceName: row.deviceName ?? null,
        enabled: row.enabled,
        minRisk: normalizeMinRisk(row.minRisk),
        updatedAt: row.updatedAt.toISOString(),
        lastNotifiedAt: row.lastNotifiedAt ? row.lastNotifiedAt.toISOString() : null,
      })),
    }),
  );
});

router.post("/mobile/push-tokens", async (req: Request, res: Response) => {
  const correlationId = correlationIdFor(req);
  if (!requireMobileAuth(req, res, correlationId)) return;

  const parsed = RegisterMobilePushTokenBody.safeParse(req.body ?? {});
  if (!parsed.success) {
    res.status(400).json({
      error: "Invalid push token registration payload.",
      code: "invalid_push_token_payload",
    });
    return;
  }

  const expoPushToken = parsed.data.expoPushToken.trim();
  if (!isValidExpoPushToken(expoPushToken)) {
    res.status(400).json({
      error:
        "Push token must be a valid Expo push token (ExponentPushToken[...] or ExpoPushToken[...]).",
      code: "invalid_expo_push_token",
    });
    return;
  }

  const minRisk = normalizeMinRisk(parsed.data.minRisk);
  const deviceName = safeText(parsed.data.deviceName, 160);

  const [saved] = await db
    .insert(mobilePushTokensTable)
    .values({
      userId: req.user!.id,
      expoPushToken,
      platform: parsed.data.platform,
      deviceName,
      enabled: true,
      minRisk,
    })
    .onConflictDoUpdate({
      target: mobilePushTokensTable.expoPushToken,
      set: {
        userId: req.user!.id,
        platform: parsed.data.platform,
        deviceName,
        enabled: true,
        minRisk,
        updatedAt: new Date(),
      },
    })
    .returning();

  res.json(
    RegisterMobilePushTokenResponse.parse({
      ok: true,
      id: saved.id,
      expoPushToken: saved.expoPushToken,
      enabled: saved.enabled,
      minRisk: normalizeMinRisk(saved.minRisk),
      message: "Device registered for urgent governed approval alerts.",
    }),
  );
});

router.delete("/mobile/push-tokens", async (req: Request, res: Response) => {
  const correlationId = correlationIdFor(req);
  if (!requireMobileAuth(req, res, correlationId)) return;

  const rawToken =
    typeof req.query.expoPushToken === "string"
      ? req.query.expoPushToken.trim()
      : null;

  const deleted = rawToken
    ? await db
        .delete(mobilePushTokensTable)
        .where(
          and(
            eq(mobilePushTokensTable.userId, req.user!.id),
            eq(mobilePushTokensTable.expoPushToken, rawToken),
          ),
        )
        .returning({ id: mobilePushTokensTable.id })
    : await db
        .delete(mobilePushTokensTable)
        .where(eq(mobilePushTokensTable.userId, req.user!.id))
        .returning({ id: mobilePushTokensTable.id });

  const message =
    deleted.length > 0
      ? rawToken
        ? "Device removed from approval push notifications."
        : "Approval push notifications disabled for all registered devices."
      : rawToken
        ? "No matching device registration was found for this account."
        : "No active push registrations were found for this account.";

  res.json(
    UnregisterMobilePushTokenResponse.parse({
      ok: true,
      removedCount: deleted.length,
      message,
    }),
  );
});

router.post("/mobile/push-tokens/test", async (req: Request, res: Response) => {
  const correlationId = correlationIdFor(req);
  if (!requireMobileAuth(req, res, correlationId)) return;

  const parsed = SendMobileTestPushAlertBody.safeParse(req.body ?? {});
  if (!parsed.success) {
    res.status(400).json({
      error: "Invalid test alert request payload.",
      code: "invalid_test_alert_payload",
    });
    return;
  }

  const requestedToken =
    typeof parsed.data.expoPushToken === "string" &&
    parsed.data.expoPushToken.trim().length > 0
      ? parsed.data.expoPushToken.trim()
      : null;

  if (requestedToken && !isValidExpoPushToken(requestedToken)) {
    res.status(400).json({
      error:
        "Push token must be a valid Expo push token (ExponentPushToken[...] or ExpoPushToken[...]).",
      code: "invalid_expo_push_token",
    });
    return;
  }

  const matchingRows = requestedToken
    ? await db
        .select()
        .from(mobilePushTokensTable)
        .where(
          and(
            eq(mobilePushTokensTable.userId, req.user!.id),
            eq(mobilePushTokensTable.enabled, true),
            eq(mobilePushTokensTable.expoPushToken, requestedToken),
          ),
        )
    : await db
        .select()
        .from(mobilePushTokensTable)
        .where(
          and(
            eq(mobilePushTokensTable.userId, req.user!.id),
            eq(mobilePushTokensTable.enabled, true),
          ),
        );

  if (matchingRows.length === 0) {
    res.status(400).json({
      error:
        "Enable approval notifications on a mobile device before sending a test alert.",
      code: "no_registered_devices",
    });
    return;
  }

  const planId = buildTestApprovalPlanId();
  const deepLink = `/approval/${planId}`;
  const schemeUrl = `spine-mobile://approval/${planId}`;

  const messages: ExpoPushMessage[] = matchingRows.map((row) => ({
    to: row.expoPushToken,
    sound: "default",
    priority: "high",
    channelId: "urgent-approvals",
    title: "Test Approval Alert (HIGH)",
    body: "Tap to confirm SpineWorkspace alerts open the approval review screen.",
    data: {
      type: "approval_required",
      isTest: true,
      planId,
      risk: "high",
      capabilityId: "spine.notifications.test_alert",
      path: deepLink,
      url: schemeUrl,
    },
  }));

  const delivery = await sendExpoPushMessages(messages);
  const now = new Date();

  if (delivery.invalidTokens.length > 0) {
    await db
      .update(mobilePushTokensTable)
      .set({ enabled: false, updatedAt: now })
      .where(
        inArray(mobilePushTokensTable.expoPushToken, delivery.invalidTokens),
      );
  }

  const deliveredSet = new Set(delivery.deliveredTokens);
  const deliveredTokenIds = matchingRows
    .filter((row) => deliveredSet.has(row.expoPushToken))
    .map((row) => row.id);

  if (deliveredTokenIds.length > 0) {
    await db
      .update(mobilePushTokensTable)
      .set({ lastNotifiedAt: now })
      .where(inArray(mobilePushTokensTable.id, deliveredTokenIds));
  }

  if (delivery.tickets.length > 0) {
    await recordExpoPushTickets({
      tickets: delivery.tickets,
      tokenIdByPushToken: new Map(
        matchingRows.map((row) => [row.expoPushToken, row.id]),
      ),
      now,
    });
  }

  const message =
    delivery.sentCount > 0 && delivery.failedCount === 0
      ? `Test alert sent to ${delivery.sentCount} ${delivery.sentCount === 1 ? "device" : "devices"}. Tap the notification to verify approval review routing.`
      : delivery.sentCount > 0
        ? `Test alert sent to ${delivery.sentCount} of ${matchingRows.length} devices (${delivery.failedCount} failed).`
        : `Could not deliver test alert (${delivery.failedCount} ${delivery.failedCount === 1 ? "failure" : "failures"}). Re-enable notifications on your device and try again.`;

  res.json(
    SendMobileTestPushAlertResponse.parse({
      ok: delivery.sentCount > 0,
      planId,
      matchedTokens: matchingRows.length,
      sentCount: delivery.sentCount,
      failedCount: delivery.failedCount,
      deepLink,
      lastNotifiedAt: deliveredTokenIds.length > 0 ? now.toISOString() : null,
      message,
    }),
  );
});

router.post(
  "/mobile/webhooks/gateway-approval",
  async (req: Request, res: Response) => {
    const correlationId = correlationIdFor(req);
    applyNoStoreHeaders(res, correlationId);

    const configuredSecret = process.env.GATEWAY_WEBHOOK_SECRET?.trim() ?? null;
    const headerSecret = req.header("x-gateway-webhook-secret")?.trim() ?? null;
    const authHeader = req.header("authorization")?.trim() ?? "";
    const bearerSecret = authHeader.toLowerCase().startsWith("bearer ")
      ? authHeader.slice(7).trim()
      : null;

    const authorizedBySecret =
      configuredSecret !== null &&
      (verifyWebhookSecret(headerSecret, configuredSecret) ||
        verifyWebhookSecret(bearerSecret, configuredSecret));

    const authorizedByUserSession =
      configuredSecret === null && req.isAuthenticated();

    if (!authorizedBySecret && !authorizedByUserSession) {
      res.status(401).json({
        error: "Unauthorized Gateway approval webhook request.",
        code: "unauthorized_webhook",
      });
      return;
    }

    const parsed = HandleGatewayApprovalWebhookBody.safeParse(req.body ?? {});
    if (!parsed.success) {
      res.status(400).json({
        error: "Invalid Gateway approval webhook payload.",
        code: "invalid_webhook_payload",
      });
      return;
    }

    const planId = parsed.data.planId.trim();
    if (!PLAN_ID_REGEX.test(planId)) {
      res.status(400).json({
        error: "Invalid approval plan identifier.",
        code: "invalid_plan_id",
      });
      return;
    }

    const risk = parsed.data.risk.trim().toLowerCase();
    const capabilityId = parsed.data.capabilityId.trim();
    const deepLink = `/approval/${planId}`;
    const schemeUrl = `spine-mobile://approval/${planId}`;

    const requestedUserIds = Array.isArray(parsed.data.targetUserIds)
      ? parsed.data.targetUserIds
          .map((id) => id.trim())
          .filter((id) => id.length > 0)
      : [];

    // When invoked from an authenticated user session without webhook secret,
    // scope delivery strictly to that user's own registered devices.
    const scopedUserIds = authorizedBySecret
      ? requestedUserIds
      : [req.user!.id];

    const candidateRows =
      scopedUserIds.length > 0
        ? await db
            .select()
            .from(mobilePushTokensTable)
            .where(
              and(
                eq(mobilePushTokensTable.enabled, true),
                inArray(mobilePushTokensTable.userId, scopedUserIds),
              ),
            )
        : await db
            .select()
            .from(mobilePushTokensTable)
            .where(eq(mobilePushTokensTable.enabled, true));

    const matchingRows = candidateRows.filter((row) =>
      riskMatchesThreshold(risk, normalizeMinRisk(row.minRisk)),
    );

    if (matchingRows.length === 0) {
      res.json(
        HandleGatewayApprovalWebhookResponse.parse({
          ok: true,
          planId,
          risk,
          matchedTokens: 0,
          sentCount: 0,
          failedCount: 0,
          deepLink,
          message:
            "No opted-in mobile devices matched this approval risk threshold.",
        }),
      );
      return;
    }

    const riskLabel = risk.toUpperCase();
    const summaryText =
      safeText(parsed.data.summary, 200) ??
      `${capabilityId} requires governed approval.`;

    const messages: ExpoPushMessage[] = matchingRows.map((row) => ({
      to: row.expoPushToken,
      sound: "default",
      priority: "high",
      channelId: "urgent-approvals",
      title: `Urgent Approval (${riskLabel})`,
      body: summaryText,
      data: {
        type: "approval_required",
        planId,
        risk,
        capabilityId,
        path: deepLink,
        url: schemeUrl,
      },
    }));

    const delivery = await sendExpoPushMessages(messages);
    const now = new Date();

    if (delivery.invalidTokens.length > 0) {
      await db
        .update(mobilePushTokensTable)
        .set({ enabled: false, updatedAt: now })
        .where(
          inArray(mobilePushTokensTable.expoPushToken, delivery.invalidTokens),
        );
    }

    const deliveredSet = new Set(delivery.deliveredTokens);
    const deliveredTokenIds = matchingRows
      .filter((row) => deliveredSet.has(row.expoPushToken))
      .map((row) => row.id);

    if (deliveredTokenIds.length > 0) {
      await db
        .update(mobilePushTokensTable)
        .set({ lastNotifiedAt: now })
        .where(inArray(mobilePushTokensTable.id, deliveredTokenIds));
    }

    if (delivery.tickets.length > 0) {
      await recordExpoPushTickets({
        tickets: delivery.tickets,
        tokenIdByPushToken: new Map(
          matchingRows.map((row) => [row.expoPushToken, row.id]),
        ),
        now,
      });
    }

    res.json(
      HandleGatewayApprovalWebhookResponse.parse({
        ok: true,
        planId,
        risk,
        matchedTokens: matchingRows.length,
        sentCount: delivery.sentCount,
        failedCount: delivery.failedCount,
        deepLink,
        message:
          delivery.sentCount > 0
            ? `Dispatched ${delivery.sentCount} push alert(s) linking to ${deepLink}.`
            : `Attempted ${matchingRows.length} push alert(s); Expo Push service reported ${delivery.failedCount} failure(s).`,
      }),
    );
  },
);

router.post(
  "/mobile/webhooks/push-receipts/check",
  async (req: Request, res: Response) => {
    const correlationId = correlationIdFor(req);
    applyNoStoreHeaders(res, correlationId);

    const configuredSecret = process.env.GATEWAY_WEBHOOK_SECRET?.trim() ?? null;
    const headerSecret = req.header("x-gateway-webhook-secret")?.trim() ?? null;
    const authHeader = req.header("authorization")?.trim() ?? "";
    const bearerSecret = authHeader.toLowerCase().startsWith("bearer ")
      ? authHeader.slice(7).trim()
      : null;

    const authorizedBySecret =
      configuredSecret !== null &&
      (verifyWebhookSecret(headerSecret, configuredSecret) ||
        verifyWebhookSecret(bearerSecret, configuredSecret));

    const authorizedByUserSession =
      configuredSecret === null && req.isAuthenticated();

    if (!authorizedBySecret && !authorizedByUserSession) {
      res.status(401).json({
        error: "Unauthorized push receipt verification request.",
        code: "unauthorized_webhook",
      });
      return;
    }

    const body = asRecord(req.body);
    const ignoreSchedule = body?.ignoreSchedule === true;
    const rawLimit = typeof body?.limit === "number" ? body.limit : undefined;
    const limit =
      rawLimit !== undefined && Number.isFinite(rawLimit)
        ? Math.floor(rawLimit)
        : undefined;

    const summary = await processPendingPushReceipts({
      ignoreSchedule,
      limit,
      userId: authorizedBySecret ? undefined : req.user!.id,
    });

    res.json({
      ok: true,
      ...summary,
      deactivatedCount: summary.deactivatedTokens.length,
    });
  },
);

export default router;
