import "server-only";

import { getActiveVersion, listVersions } from "./config";
import { BoardStoreUnavailableError } from "./errors";
import { loadSurface, type SurfaceContext } from "./surfaces";
import { readApprovalQueue } from "../console/approvals";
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

/** Counts connections the marketplace owner reports as authorized or connected. */
export function connectionSummaryValue(surface: BoardSurface): string {
  if (surface.state !== "ready" && surface.state !== "empty") return "";
  const connected = surface.rows.filter(
    (row) => row.cells.authorization === "active" || row.cells.connected === "yes"
  ).length;
  return `${connected} of ${surface.rows.length}`;
}

async function readinessSummary(ctx: SurfaceContext): Promise<BoardSummary> {
  const asOf = new Date().toISOString();
  try {
    const active = await getActiveVersion(ctx.actor, ctx.request);
    const versions = await listVersions(ctx.actor, ctx.request);

    if (!active) {
      return {
        id: "readiness",
        label: "Workspace metadata",
        value: "Not applied",
        state: "not_configured",
        asOf,
        detail:
          versions.length > 0
            ? `${versions.length} configuration version(s) recorded, no workspace metadata applied.`
            : "No workspace metadata has been applied. Runtime readiness is assessed in Activation Hub.",
        drilldown: { href: "/configuration", label: "Open configuration" },
        source: "Tenants workspace metadata",
      };
    }

    const observation = active.observation;
    if (!observation) {
      return {
        id: "readiness",
        label: "Workspace metadata",
        value: "Unverified",
        state: "unverified",
        asOf,
        detail: `v${active.version} workspace metadata is applied but has not been independently read back.`,
        drilldown: { href: `/configuration/versions/${active.id}`, label: "Inspect version" },
        source: "Tenants workspace metadata",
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
      label: "Workspace metadata",
      value:
        observation.state === "verified"
          ? "Observed"
          : observation.state === "partial"
            ? "Drifted"
            : observation.state === "failed"
              ? "Failed"
              : "Unverified",
      state,
      asOf: observation.observedAt,
      detail: `${observation.detail} Runtime readiness is assessed separately in Activation Hub.`,
      drilldown: { href: `/configuration/versions/${active.id}`, label: "Inspect version" },
      source: observation.source,
    };
  } catch (error) {
    return {
      id: "readiness",
      label: "Workspace metadata",
      value: "—",
      state: error instanceof BoardStoreUnavailableError ? "not_configured" : "unavailable",
      asOf,
      detail:
        error instanceof Error ? error.message : "The workspace configuration owner could not be read.",
      drilldown: { href: "/configuration", label: "Open configuration" },
      source: "Tenants workspace metadata",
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

async function approvalQueueSummary(ctx: SurfaceContext): Promise<BoardSummary> {
  const queue = await readApprovalQueue(ctx.actor, ctx.request);
  const ready = queue.state === "ready";
  const state: BoardSurfaceState = ready
    ? queue.truncated
      ? "partial"
      : queue.approvals.length
        ? "ready"
        : "empty"
    : queue.state === "unbound"
      ? "not_configured"
      : queue.state;
  return {
    id: "pending-decisions",
    label: "Pending decisions",
    value: ready ? `${queue.approvals.length}${queue.truncated ? "+" : ""}` : "—",
    state,
    asOf: new Date().toISOString(),
    detail: ready
      ? queue.truncated
        ? `Showing the newest ${queue.approvals.length} plans; more pending plans exist.`
        : `${queue.approvals.length} unexpired plan(s) awaiting review in this workspace without a recorded dispatch.`
      : queue.state === "denied"
        ? "This session cannot read the workspace approval queue."
        : queue.state === "unbound"
          ? "The approval queue is not connected."
          : "The workspace approval queue could not be loaded.",
    drilldown: { href: "/govern/approvals", label: "Open approval queue" },
    source: "Govern workspace approval queue",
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
        drilldown: { href: "/integrate?view=connections", label: "Open connections" },
        value: connectionSummaryValue,
        detail: (surface) => `${surface.rows.length} connection(s) reported.`,
      }),
      surfaceSummary(ctx, {
        id: "capabilities",
        label: "Runtime layers",
        surface: "capabilities",
        drilldown: { href: "/health", label: "Open runtime health" },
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
      approvalQueueSummary(ctx),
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
    summaries: [readiness, connections, capabilities, contextFreshness, pendingDecisions, usage],
    traceId: ctx.actor.traceId,
  };
}
