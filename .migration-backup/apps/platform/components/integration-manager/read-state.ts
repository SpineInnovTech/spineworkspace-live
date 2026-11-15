import type { BoardSurface } from "@/lib/board-client";

export const STALE_AFTER_MS = 5 * 60_000;
export interface ReadSubject { noun: string; unavailableTitle: string; unavailableBody: string }
export interface ReadNotice { variant: "warning" | "destructive"; title: string; body: string }
export const CATALOG_READ: ReadSubject = {
  noun: "tools", unavailableTitle: "Connection check unavailable",
  unavailableBody: "We could not check which tools are ready to connect. Refresh connections to try again.",
};
export const CONNECTIONS_READ: ReadSubject = {
  noun: "connections", unavailableTitle: "Connections could not be checked",
  unavailableBody: "Refresh to read their current state.",
};
function field(error: unknown, name: "status" | "reason"): unknown {
  if (typeof error !== "object" || error === null) return undefined;
  if (name === "status" && "status" in error) return error.status;
  if (name === "reason" && "reason" in error) return error.reason;
  return undefined;
}
function capitalize(value: string) { return value.charAt(0).toUpperCase() + value.slice(1); }
export function readNotice(subject: ReadSubject, surface: Pick<BoardSurface, "state" | "reason"> | undefined, error: unknown): ReadNotice | null {
  const status = field(error, "status");
  const reason = field(error, "reason");
  if (status === 401) return { variant: "warning", title: "Session expired", body: `Sign in to Spine again, then refresh. ${capitalize(subject.noun)} are not shown as current until a read succeeds.` };
  if (status === 403) return { variant: "destructive", title: "Access denied", body: typeof reason === "string" && reason.trim() ? reason : `Your role cannot read ${subject.noun} in this workspace.` };
  if (error) return { variant: "warning", title: subject.unavailableTitle, body: subject.unavailableBody };
  if (!surface || surface.state === "ready" || surface.state === "empty") return null;
  if (surface.state === "denied") return { variant: "destructive", title: "Access denied", body: surface.reason ?? `Your role cannot read ${subject.noun} in this workspace.` };
  if (surface.state === "not_configured") return { variant: "warning", title: "Not configured", body: surface.reason ?? `The source for ${subject.noun} is not configured for this workspace.` };
  if (surface.state === "unverified") return { variant: "warning", title: "Unverified", body: surface.reason ?? `The source for ${subject.noun} could not be verified, so nothing is shown as confirmed.` };
  if (surface.state === "partial") return { variant: "warning", title: "Partial read", body: surface.reason ?? `Some ${subject.noun} could not be read. Missing entries are not shown as available.` };
  return { variant: "warning", title: subject.unavailableTitle, body: surface.reason ?? subject.unavailableBody };
}
export function readAgeMs(asOf: string | undefined, now: number): number | null {
  if (!asOf) return null;
  const read = Date.parse(asOf);
  return Number.isNaN(read) ? null : Math.max(0, now - read);
}
