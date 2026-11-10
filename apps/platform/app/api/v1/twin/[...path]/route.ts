import { NextResponse } from "next/server";

import { resolveActor } from "@/lib/server/session";
import {
  callGateway,
  credentialHeaders,
  envelope,
  gatewayOrigin,
  newTraceId,
  sourceStatusOf,
  TWIN_UPSTREAM,
  type UpstreamResult,
} from "@/lib/twin/server/forward";
import type {
  TwinCommandOutcome,
  TwinCommandResult,
  TwinContextView,
  TwinModelStatus,
  TwinStreamEvent,
  TwinSurfaceBootstrap,
  TwinWorkDetail,
  TwinWorkSummary,
} from "@/lib/twin/surface-contract";

export const dynamic = "force-dynamic";
export const revalidate = 0;

const NO_STORE = { "Cache-Control": "private, no-store", Vary: "Cookie, Authorization" } as const;
const MAX_MESSAGE_LENGTH = 4000;
const IDEMPOTENCY_KEY = /^[A-Za-z0-9_-]{8,128}$/;

type Ctx = { params: Promise<{ path: string[] }> };

function json<T>(body: T, status = 200) {
  return NextResponse.json(body, { status, headers: NO_STORE });
}

function denyUnauthenticated(traceId: string) {
  return json(envelope(traceId, null, { actor: { state: "forbidden" } }), 401);
}

function asString(value: unknown): string | undefined {
  return typeof value === "string" && value.length > 0 ? value : undefined;
}

/* ---------------------------------------------------------------- GET */

export async function GET(request: Request, ctx: Ctx) {
  const traceId = newTraceId();
  const startedAt = Date.now();
  const { path } = await ctx.params;

  const actor = await resolveActor(request);
  if (!actor) return denyUnauthenticated(traceId);

  const [head, id] = path;

  if (head === "bootstrap" && path.length === 1) {
    const [works, state] = await Promise.all([
      callGateway<{ works?: TwinWorkSummary[] }>(request, traceId, TWIN_UPSTREAM.workList, {
        dependency: "twin-work-list",
      }),
      callGateway<unknown>(request, traceId, TWIN_UPSTREAM.state, { dependency: "twin-runtime" }),
    ]);

    const model: TwinModelStatus =
      state.kind === "ok"
        ? { state: "unknown", detail: "Runtime reachable. Model readiness is confirmed on the first turn." }
        : { state: "unknown", detail: "Runtime state could not be read." };

    const data: TwinSurfaceBootstrap = {
      actor: {
        principalId: actor.userId,
        tenantId: actor.tenantId,
        roleLabel: actor.profile,
        capabilities: [],
      },
      model,
      works: works.kind === "ok" && Array.isArray(works.body.works) ? works.body.works : [],
    };

    return json(
      envelope(
        traceId,
        data,
        {
          actor: { state: "ok" },
          model: sourceStatusOf(state),
          work:
            works.kind === "ok" && data.works.length === 0
              ? { state: "empty" }
              : sourceStatusOf(works),
        },
        startedAt
      )
    );
  }

  if (head === "work" && id && path.length === 2) {
    const result = await callGateway<TwinWorkDetail>(request, traceId, TWIN_UPSTREAM.work(id), {
      dependency: "twin-work",
    });
    const valid = result.kind === "ok" && typeof result.body?.summary?.workId === "string";
    return json(
      envelope(
        traceId,
        valid && result.kind === "ok" ? result.body : null,
        {
          work:
            result.kind === "ok" && !valid
              ? { state: "error", code: "upstream_invalid", message: "Work detail was malformed" }
              : sourceStatusOf(result),
        },
        startedAt
      ),
      result.kind === "forbidden" ? 403 : 200
    );
  }

  if (head === "context" && path.length === 1) {
    const entityRef = new URL(request.url).searchParams.get("entityRef");
    const upstream = TWIN_UPSTREAM.context + (entityRef ? `?entityRef=${encodeURIComponent(entityRef)}` : "");
    const result = await callGateway<TwinContextView>(request, traceId, upstream, {
      dependency: "twin-context",
    });
    return json(
      envelope(
        traceId,
        result.kind === "ok" ? result.body : null,
        { context: sourceStatusOf(result) },
        startedAt
      )
    );
  }

  return json({ error: "Unknown Twin operation" }, 404);
}

/* --------------------------------------------------------------- POST */

function commandResult(
  result: UpstreamResult<{ message?: string; workId?: string; workVersion?: number }>,
  fallbackWorkId?: string
): { body: TwinCommandResult; status: number } {
  const outcomeOf = (): TwinCommandOutcome => {
    switch (result.kind) {
      case "ok":
        return "accepted";
      case "forbidden":
      case "unauthenticated":
        return "denied";
      case "conflict":
        return "conflict";
      case "unsupported":
        return "unsupported";
      case "unavailable":
        return "unavailable";
      default:
        return "error";
    }
  };
  const outcome = outcomeOf();
  const messages: Record<TwinCommandOutcome, string> = {
    accepted: "Accepted by the owning service. The effect is not confirmed until it reports back.",
    denied: "You are not permitted to do this.",
    conflict: result.kind === "conflict" ? result.message : "The Work changed.",
    unsupported: "The runtime does not provide this operation yet.",
    unavailable: "The owning service is unavailable. Nothing was changed.",
    error: result.kind === "error" ? result.message : "The operation failed.",
  };
  const upstream = result.kind === "ok" ? result.body : undefined;
  return {
    body: {
      outcome,
      message: upstream?.message ?? messages[outcome],
      workId: upstream?.workId ?? fallbackWorkId,
      workVersion: upstream?.workVersion,
      effectConfirmed: false,
    },
    status:
      outcome === "accepted" ? 202 : outcome === "denied" ? 403 : outcome === "conflict" ? 409 : outcome === "error" ? 502 : 503,
  };
}

function sse(events: TwinStreamEvent[]): Response {
  return new Response(
    events.map((e) => `data: ${JSON.stringify(e)}\n\n`).join(""),
    {
      headers: {
        "Content-Type": "text/event-stream; charset=utf-8",
        "Cache-Control": "private, no-store, no-transform",
        "X-Accel-Buffering": "no",
      },
    }
  );
}

export async function POST(request: Request, ctx: Ctx) {
  const traceId = newTraceId();
  const { path } = await ctx.params;

  const actor = await resolveActor(request);
  if (!actor) return denyUnauthenticated(traceId);
  if (actor.profile === "guest") {
    return json({ outcome: "denied", message: "Your profile cannot use the Twin.", effectConfirmed: false }, 403);
  }

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return json({ error: "Invalid JSON body" }, 400);
  }

  const idempotencyKey = asString(body.idempotencyKey);
  if (!idempotencyKey || !IDEMPOTENCY_KEY.test(idempotencyKey)) {
    return json({ error: "idempotencyKey is required" }, 400);
  }

  const [head, id, action] = path;

  if (head === "intent" && path.length === 1) {
    const message = asString(body.message)?.trim();
    if (!message) return json({ error: "message is required" }, 400);
    if (message.length > MAX_MESSAGE_LENGTH) return json({ error: "message is too long" }, 413);

    const origin = gatewayOrigin();
    if (!origin) {
      return sse([{ type: "error", code: "gateway_unconfigured", message: "Gateway origin is not configured." }]);
    }

    const headers = credentialHeaders(request, traceId);
    headers.set("content-type", "application/json");
    headers.set("accept", "text/event-stream");
    headers.set("idempotency-key", idempotencyKey);

    let upstream: Response;
    try {
      upstream = await fetch(`${origin}${TWIN_UPSTREAM.chat}`, {
        method: "POST",
        headers,
        body: JSON.stringify({
          message,
          session_id: asString(body.workId),
          entity_id: asString(body.entityRef),
        }),
        cache: "no-store",
        signal: request.signal,
      });
    } catch {
      return sse([{ type: "error", code: "runtime_unreachable", message: "The Twin runtime did not respond. Nothing was sent." }]);
    }

    if (!upstream.ok || !upstream.body) {
      const denied = upstream.status === 401 || upstream.status === 403;
      return sse([
        {
          type: "error",
          code: denied ? "forbidden" : `upstream_${upstream.status}`,
          message: denied ? "You are not permitted to use the Twin here." : `The Twin runtime responded ${upstream.status}.`,
        },
      ]);
    }

    return new Response(upstream.body, {
      headers: {
        "Content-Type": "text/event-stream; charset=utf-8",
        "Cache-Control": "private, no-store, no-transform",
        "X-Accel-Buffering": "no",
        "x-trace-id": traceId,
      },
    });
  }

  if (head === "work" && id && path.length === 3) {
    const workId = id;

    if (action === "decision") {
      const decision = body.decision;
      const planId = asString(body.planId);
      const planDigest = asString(body.planDigest);
      const planVersion = body.planVersion;
      if (
        (decision !== "approve" && decision !== "reject") ||
        !planId ||
        !planDigest ||
        typeof planVersion !== "number"
      ) {
        return json({ error: "decision, planId, planVersion and planDigest are required" }, 400);
      }
      const result = await callGateway(request, traceId, TWIN_UPSTREAM.decision(workId), {
        method: "POST",
        dependency: "twin-decision",
        body: { decision, planId, planVersion, planDigest, idempotencyKey },
      });
      const mapped = commandResult(result as never, workId);
      return json(mapped.body, mapped.status);
    }

    if (action === "intervene") {
      const intervention = body.action;
      const expectedVersion = body.expectedVersion;
      if ((intervention !== "pause" && intervention !== "cancel") || typeof expectedVersion !== "number") {
        return json({ error: "action and expectedVersion are required" }, 400);
      }
      const result = await callGateway(request, traceId, TWIN_UPSTREAM.intervene(workId), {
        method: "POST",
        dependency: "twin-intervene",
        body: { action: intervention, expectedVersion, idempotencyKey },
      });
      const mapped = commandResult(result as never, workId);
      return json(mapped.body, mapped.status);
    }

    if (action === "resume") {
      const expectedVersion = body.expectedVersion;
      if (typeof expectedVersion !== "number") {
        return json({ error: "expectedVersion is required" }, 400);
      }
      const result = await callGateway(request, traceId, TWIN_UPSTREAM.resume(workId), {
        method: "POST",
        dependency: "twin-resume",
        body: { expectedVersion, idempotencyKey },
      });
      const mapped = commandResult(result as never, workId);
      return json(mapped.body, mapped.status);
    }
  }

  return json({ error: "Unknown Twin operation" }, 404);
}
