import "server-only";

import { getActiveVersion, listVersions } from "./config";
import { BoardStoreUnavailableError } from "./db";
import { loadSurface, type SurfaceContext } from "./surfaces";
import type { BoardOverview, BoardSummary, BoardSurface, BoardSurfaceState } from "./types";

/**
 * The six Overview summaries.
 *
 * Each summary is derived from the same loader that backs its drilldown, so
 * the headline and the detail page can never disagree. A summary that cannot
 * be evidenced reports `unavailable` or `not_configured` with a dash for the
 * value — it never shows a zero that reads as "healthy".
 */

function dash(state: BoardSurfaceState): string {
  return state === "ready" || state === "partial" || state === "empty" ? "" : "—";
}

async function readinessSummary(ctx: SurfaceContext): Promise<BoardSummary> {
  const asOf = new Date().toISOString();
  try {
    const active = await getActiveVersion(ctx.actor);
    const versions = await listVersions(ctx.actor);

    if (!active) {
      return {
        id: "readiness",
        label: "Readiness",
        value: "Not activated",
        state: "not_configured",
        asOf,
        detail:
          versions.length > 0
            ? `${versions.length} configuration version(s) recorded, none active.`
            : "No configuration has been saved for this workspace yet.",
        drilldown: { href: "/configuration", label: "Open configuration" },
        source: "Board configuration",
      };
    }

    const observation = active.observation;
    if (!observation) {
      return {
        id: "readiness",
        label: "Readiness",
        value: "Unverified",
        state: "unverified",
        asOf,
        detail: `v${active.version} is active but has not been read back from the runtime.`,
        drilldown: { href: `/configuration/versions/${active.id}`, label: "Inspect version" },
        source: "Board configuration",
      };
    }

    const state: BoardSurfaceState =
      observation.state === "verified"
        ? "ready"
        : observation.state === "partial"
          ? "partial"
          : observation.state === "failed"
            ? "unavailable"
            : "unverified";

    return {
      id: "readiness",
      label: "Readiness",
      value:
        observation.state === "verified"
          ? "Ready"
          : observation.state === "partial"
            ? "Partial"
            : observation.state === "failed"
              ? "Failed"
              : "Unverified",
      state,
      asOf: observation.observedAt,
      detail: observation.detail,
      drilldown: { href: `/configuration/versions/${active.id}`, label: "Inspect version" },
      source: observation.source,
    };
  } catch (error) {
    return {
      id: "readiness",
      label: "Readiness",
      value: "—",
      state: error instanceof BoardStoreUnavailableError ? "not_configured" : "unavailable",
      asOf,
      detail:
        error instanceof Error ? error.message : "The Board configuration store could not be read.",
      drilldown: { href: "/configuration", label: "Open configuration" },
      source: "Board configuration",
    };
  }
}

async function surfaceSummary(
  ctx: SurfaceContext,
  input: {
    id: BoardSummary["id"];
    label: string;
    surface: string;
    drilldown: { href: string; label: string };
    value: (surface: BoardSurface) => string;
    detail: (surface: BoardSurface) => string;
  }
): Promise<BoardSummary> {
  const surface = await loadSurface(ctx, input.surface);
  if (!surface) {
    return {
      id: input.id,
      label: input.label,
      value: "—",
      state: "unavailable",
      asOf: new Date().toISOString(),
      detail: "This summary has no bound surface.",
      drilldown: input.drilldown,
      source: "unbound",
    };
  }
  return {
    id: input.id,
    label: input.label,
    value: input.value(surface) || dash(surface.state),
    state: surface.state,
    asOf: surface.asOf,
    detail: surface.reason ?? input.detail(surface),
    drilldown: input.drilldown,
    source: surface.source,
  };
}

export async function buildOverview(ctx: SurfaceContext): Promise<BoardOverview> {
  const [readiness, connections, capabilities, contextFreshness, pendingDecisions, usage] =
    await Promise.all([
      readinessSummary(ctx),
      surfaceSummary(ctx, {
        id: "connections",
        label: "Connections",
        surface: "connections",
        drilldown: { href: "/connections", label: "Open connections" },
        value: (surface) => {
          if (surface.state !== "ready" && surface.state !== "empty") return "";
          const connected = surface.rows.filter(
            (row) => row.cells.status === "connected" || row.cells.status === "ready"
          ).length;
          return `${connected} of ${surface.rows.length}`;
        },
        detail: (surface) => `${surface.rows.length} connection(s) reported.`,
      }),
      surfaceSummary(ctx, {
        id: "capabilities",
        label: "Runtime layers",
        surface: "capabilities",
        drilldown: { href: "/capabilities", label: "Open runtime layers" },
        value: (surface) => {
          if (surface.state !== "ready" && surface.state !== "partial") return "";
          const healthy = surface.rows.filter((row) => row.cells.status === "healthy").length;
          return `${healthy} of ${surface.rows.length}`;
        },
        detail: (surface) =>
          `${surface.rows.length} runtime layer(s) probed. Capabilities are resolved per Work item, not counted here.`,
      }),
      surfaceSummary(ctx, {
        id: "context-freshness",
        label: "Business context",
        surface: "context/quality",
        drilldown: { href: "/context/quality", label: "Open context quality" },
        value: (surface) => surface.rows.find((row) => row.id === "verdict")?.cells.value ?? "",
        detail: (surface) =>
          surface.rows.find((row) => row.id === "coverage")
            ? `Coverage ${surface.rows.find((row) => row.id === "coverage")?.cells.value}, quality ${surface.rows.find((row) => row.id === "quality")?.cells.value}.`
            : "Coverage and quality were not reported.",
      }),
      surfaceSummary(ctx, {
        id: "pending-decisions",
        label: "Pending decisions",
        surface: "governance",
        drilldown: { href: "/governance", label: "Open governance" },
        value: (surface) => {
          if (surface.state !== "ready" && surface.state !== "empty") return "";
          return String(surface.rows.length);
        },
        detail: (surface) => `${surface.rows.length} decision(s) awaiting a human.`,
      }),
      surfaceSummary(ctx, {
        id: "usage",
        label: "Usage & plan",
        surface: "usage",
        drilldown: { href: "/usage", label: "Open usage" },
        value: (surface) => {
          if (surface.state !== "ready" && surface.state !== "empty") return "";
          return `${surface.rows.length} meter(s)`;
        },
        detail: (surface) => `${surface.rows.length} meter(s) reported by billing.`,
      }),
    ]);

  return {
    asOf: new Date().toISOString(),
    tenantId: ctx.actor.tenantId,
    workspaceId: ctx.actor.workspaceId,
    role: ctx.actor.role,
    summaries: [
      readiness,
      connections,
      capabilities,
      contextFreshness,
      pendingDecisions,
      usage,
    ],
    traceId: ctx.actor.traceId,
  };
}
