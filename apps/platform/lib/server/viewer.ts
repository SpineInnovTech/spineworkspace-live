import "server-only";

import { createElement, type ReactElement } from "react";
import { notFound } from "next/navigation";

import { ConsoleAdminOnly } from "@/components/console/console-admin-only";
import { SessionRecovery } from "@/components/shell/session-recovery";
import type { UserProfile } from "../env";
import { devViewer, devViewerEnabled } from "./dev-viewer";
import { getSession } from "./session";

/**
 * Server-resolved viewer for every console layout and page.
 *
 * This is the only place the console decides who is looking at it. Layouts read
 * the viewer and pass serialisable facts down; nothing client-side derives a
 * role, tenant or boundary. (`ACCESS_AND_PROFILES.md`: no service re-derives
 * identity; no service trusts client-supplied role/tenant values.)
 */
export type ConsoleEnvironment = "development" | "production";

export interface Viewer {
  userId: string;
  tenantId: string;
  workspaceId: string;
  profile: UserProfile;
  /**
   * Explicit platform-owner claim. True only for an `admin` profile on a tenant
   * listed in `SPINE_PLATFORM_OWNER_TENANTS`. Never inferred from profile alone:
   * a customer admin is not a platform operator.
   */
  platformOwner: boolean;
  environment: ConsoleEnvironment;
  /** How identity was established. Only ever a verified One Auth session in a real deployment. */
  via: "session";
  /**
   * True when the viewer was minted by the build-time harness (`dev-viewer.ts`) rather than a session. Absent on every
   * real viewer. Screens that print a person's name must print the synthetic label when this is set.
   */
  synthetic?: boolean;
}

const DEFAULT_OWNER_TENANTS = ["spineworkspace"];

function ownerTenants(): Set<string> {
  const raw = process.env.SPINE_PLATFORM_OWNER_TENANTS;
  const list = raw
    ? raw
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean)
    : DEFAULT_OWNER_TENANTS;
  return new Set(list);
}

export function isProductionRuntime(): boolean {
  return process.env.NODE_ENV === "production" && process.env.VERCEL_ENV !== "preview";
}

export function consoleEnvironment(): ConsoleEnvironment {
  const explicit = process.env.ENVIRONMENT?.toLowerCase();
  if (explicit === "production" || explicit === "prod") return "production";
  if (explicit === "development" || explicit === "dev") return "development";
  return process.env.VERCEL_ENV === "production" ? "production" : "development";
}

export function resolvePlatformOwner(profile: UserProfile, tenantId: string): boolean {
  return profile === "admin" && ownerTenants().has(tenantId);
}

/**
 * Resolve the viewer from the shared session cookie. Every environment fails
 * closed when Gateway cannot verify the session.
 */
export async function getViewer(): Promise<Viewer | null> {
  // Build harness: only when SPINE_DEV_VIEWER=1 and not production (dev-viewer.ts throws in production).
  if (devViewerEnabled()) return devViewer();

  const session = await getSession().catch(() => null);
  const environment = consoleEnvironment();

  if (session) {
    return {
      userId: session.userId,
      tenantId: session.tenantId,
      workspaceId: session.workspaceId,
      profile: session.profile,
      platformOwner: resolvePlatformOwner(session.profile, session.tenantId),
      environment,
      via: "session",
    };
  }

  return null;
}

/** Control Board boundary. Non-owners get 404: the surface does not exist for them. */
export async function requirePlatformOwner(): Promise<Viewer> {
  const viewer = await getViewer();
  if (!viewer || !viewer.platformOwner) notFound();
  return viewer;
}

/** An admin-only page resolves either the viewer or the locked state to render. */
export type ConsoleAdminAccess = Viewer | ReactElement;

export function isConsoleViewer(access: ConsoleAdminAccess): access is Viewer {
  return typeof access === "object" && access !== null && "profile" in access && "tenantId" in access;
}

/**
 * Admin-only read boundary (ADR-2026-12-02-01, decision 4). Returns the viewer
 * for an admin; every other profile gets the locked state instead of data.
 */
export async function requireConsoleAdmin(): Promise<ConsoleAdminAccess> {
  const viewer = await getViewer();
  // Signed out: offer sign-in, never the admin lock (which would imply a session).
  if (!viewer) return createElement(SessionRecovery);
  if (viewer.profile === "admin") return viewer;
  return createElement(ConsoleAdminOnly, { organization: viewer.tenantId });
}

/**
 * Console read permission. Guests may see the shell but not operational data;
 * every aggregation-layer read checks this before touching a source.
 */
export function canReadConsoleData(viewer: Viewer): boolean {
  return viewer.profile !== "guest";
}
