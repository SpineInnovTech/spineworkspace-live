import { NextRequest, NextResponse } from "next/server";

/**
 * Activation readiness — forwards the caller's One Access session to the
 * platform readiness projection (/api/activation/readiness on the web app).
 *
 * When the session is absent or the platform is unreachable, this returns
 * an honest all-pending payload: the absence of a report IS the state.
 * The app never fabricates "complete" stages.
 */

export const dynamic = "force-dynamic";

const PLATFORM_URL =
  process.env.IW_APP_URL ||
  process.env.NEXT_PUBLIC_IW_APP_URL ||
  "https://app.spineworkspace.com";

const NOT_REPORTED_STAGES = [
  "authentication",
  "provider-workspace",
  "spine-binding",
  "schema-validation",
  "initial-sync",
  "operational",
] as const;

const STAGE_LABELS: Record<string, string> = {
  authentication: "Authentication",
  "provider-workspace": "Provider Workspace",
  "spine-binding": "Spine Binding",
  "schema-validation": "Schema Validation",
  "initial-sync": "Initial Sync",
  operational: "Operational",
};

function notReportedPayload() {
  return {
    stages: NOT_REPORTED_STAGES.map((id) => ({
      id,
      label: STAGE_LABELS[id],
      status: "pending" as const,
      detail:
        id === "authentication"
          ? "Sign in via One Access to report readiness."
          : "Not reported — no session or no persisted evidence.",
    })),
    discoveredSources: [],
    generatedAt: new Date().toISOString(),
    source: "not_reported" as const,
  };
}

export async function GET(request: NextRequest) {
  const authorization = request.headers.get("authorization") ?? "";
  const cookie = request.headers.get("cookie") ?? "";
  if (!authorization && !cookie) {
    return NextResponse.json(notReportedPayload());
  }

  try {
    const res = await fetch(`${PLATFORM_URL}/api/activation/readiness`, {
      headers: {
        ...(authorization ? { Authorization: authorization } : {}),
        Cookie: cookie,
      },
      cache: "no-store",
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) return NextResponse.json(notReportedPayload());
    return NextResponse.json(await res.json());
  } catch {
    return NextResponse.json(notReportedPayload());
  }
}
