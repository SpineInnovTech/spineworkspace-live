import { NextResponse } from "next/server";

import { resolveActor } from "@/lib/server/session";
import { isSameOriginMutation } from "@/lib/server/request-origin";
import {
  parseTwinContextRecordRef,
  readTwinBusinessContext,
  SPINE_CONTEXT_ANCHOR_ID,
  TwinContextError,
} from "@/lib/server/twin-context";
import { executeTwinIntent, getTwinRun, listTwinRuns } from "@/lib/server/twin-runtime";
import type { EvidenceAnchor, RunIntent } from "@spineworkspace/cloudflare-adapters";

export const dynamic = "force-dynamic";
export const revalidate = 0;

const NO_STORE = { "Cache-Control": "private, no-store", Vary: "Cookie, Authorization" } as const;

const RUN_ID = /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i;
const MAX_QUESTION_CHARS = 2_000;
const MAX_ANCHORS = 24;
const MAX_ANCHOR_TEXT_CHARS = 4000;
const INTENTS = new Set<RunIntent>(["chat", "reasoning", "summarization", "extraction", "triage"]);

function parseAnchors(raw: unknown): EvidenceAnchor[] {
  if (!Array.isArray(raw)) return [];
  const anchors: EvidenceAnchor[] = [];

  for (const entry of raw.slice(0, MAX_ANCHORS)) {
    if (!entry || typeof entry !== "object") continue;
    const value = entry as Record<string, unknown>;
    const id = typeof value.id === "string" ? value.id.trim() : "";
    const label = typeof value.label === "string" ? value.label.trim() : "";
    if (!id || !label || id.toLowerCase() === SPINE_CONTEXT_ANCHOR_ID) continue;

    anchors.push({
      id,
      label,
      text: typeof value.text === "string" ? value.text.slice(0, MAX_ANCHOR_TEXT_CHARS) : "",
      source: "user",
    });
  }

  return anchors;
}

/**
 * GET — run history within the verified principal's current workspace.
 */
export async function GET(request: Request) {
  const actor = await resolveActor(request);
  if (!actor) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401, headers: NO_STORE });
  }

  const cursor = new URL(request.url).searchParams.get("cursor");
  if (cursor !== null && !RUN_ID.test(cursor)) {
    return NextResponse.json({ error: "Invalid history cursor" }, { status: 400, headers: NO_STORE });
  }

  try {
    return NextResponse.json(await listTwinRuns(actor, cursor?.toLowerCase()), { headers: NO_STORE });
  } catch {
    return NextResponse.json({ error: "Run history unavailable" }, { status: 503, headers: NO_STORE });
  }
}

/**
 * POST — run one authorized Twin intent.
 *
 * The body carries the question and the evidence the user chose to attach. It
 * cannot carry a tenant, a principal, a model route or a credential: those are
 * resolved on the server from the verified session and the tenant's connections.
 */
export async function POST(request: Request) {
  if (request.headers.has("cookie") && !isSameOriginMutation(request)) {
    return NextResponse.json({ error: "Request origin was rejected." }, { status: 403, headers: NO_STORE });
  }
  const actor = await resolveActor(request);
  if (!actor) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401, headers: NO_STORE });
  }
  if (actor.profile === "guest") {
    return NextResponse.json({ error: "This session cannot run Twin objectives." }, { status: 403, headers: NO_STORE });
  }

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400, headers: NO_STORE });
  }

  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400, headers: NO_STORE });
  }

  const question = typeof body.question === "string" ? body.question.trim() : "";
  if (question.length < 3) {
    return NextResponse.json(
      { error: "question is required and must be at least 3 characters" },
      { status: 400, headers: NO_STORE }
    );
  }
  if (question.length > MAX_QUESTION_CHARS) {
    return NextResponse.json(
      { error: `question must be ${MAX_QUESTION_CHARS} characters or fewer` },
      { status: 422, headers: NO_STORE }
    );
  }

  const intent =
    typeof body.intent === "string" && INTENTS.has(body.intent as RunIntent)
      ? (body.intent as RunIntent)
      : "chat";

  const workId = typeof body.workId === "string" ? body.workId.trim().toLowerCase() : "";
  if (workId) {
    if (!RUN_ID.test(workId)) {
      return NextResponse.json({ error: "Work reference not found" }, { status: 404, headers: NO_STORE });
    }
    try {
      const { run } = await getTwinRun(actor, workId);
      if (run?.workId !== workId) {
        return NextResponse.json({ error: "Work reference not found" }, { status: 404, headers: NO_STORE });
      }
    } catch {
      return NextResponse.json({ error: "Run history unavailable" }, { status: 503, headers: NO_STORE });
    }
  }

  const contextRecord = body.contextRecord === undefined ? null : parseTwinContextRecordRef(body.contextRecord);
  if (body.contextRecord !== undefined && !contextRecord) {
    return NextResponse.json({ error: "Choose a valid business record." }, { status: 400, headers: NO_STORE });
  }

  try {
    const context = contextRecord ? await readTwinBusinessContext(request, actor, contextRecord) : null;
    const anchors = parseAnchors(body.anchors);
    const result = await executeTwinIntent(actor, {
      question,
      intent,
      ...(workId ? { workId } : {}),
      anchors: context ? [context.anchor, ...anchors.slice(0, MAX_ANCHORS - 1)] : anchors,
      ...(typeof body.maxOutputTokens === "number" && Number.isFinite(body.maxOutputTokens)
        ? { maxOutputTokens: Math.min(Math.max(Math.trunc(body.maxOutputTokens), 128), 4_000) }
        : {}),
    });

    return NextResponse.json(
      { ...result, durability: result.record.persistence, ...(context ? { businessContext: context.summary } : {}) },
      { headers: NO_STORE }
    );
  } catch (error) {
    if (error instanceof TwinContextError) {
      return NextResponse.json({ error: error.message }, { status: error.status, headers: NO_STORE });
    }
    return NextResponse.json({ error: "Twin runtime unavailable" }, { status: 503, headers: NO_STORE });
  }
}
