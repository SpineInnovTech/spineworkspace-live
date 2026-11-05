import "server-only";

import { notFound } from "next/navigation";

import type { UserProfile } from "../env";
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
  profile: UserProfile;
  /**
   * Explicit platform-owner claim. True only for an `admin` profile on a tenant
   * listed in `SPINE_PLATFORM_OWNER_TENANTS`. Never inferred from profile alone:
   * a customer admin is not a platform operator.
   */
  platformOwner: boolean;
  environment: ConsoleEnvironment;
  /** How the viewer was established. `preview-default` is a dev-only affordance. */
  via: "session" | "preview-default";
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

function resolvePlatformOwner(profile: UserProfile, tenantId: string): boolean {
  return profile === "admin" && ownerTenants().has(tenantId);
}

/**
 * Resolve the viewer from the shared session cookie. Outside production, an
 * absent session resolves to a clearly-labelled preview viewer so local work
 * and sandbox previews render; the shell shows a banner when this happens.
 */
export async function getViewer(): Promise<Viewer | null> {
  const session = await getSession().catch(() => null);
  const environment = consoleEnvironment();

  if (session) {
    return {
      userId: session.userId,
      tenantId: session.tenantId,
      profile: session.profile,
      platformOwner: resolvePlatformOwner(session.profile, session.tenantId),
      environment,
      via: "session",
    };
  }

  if (isProductionRuntime()) return null;

  const tenantId = process.env.SPINE_PREVIEW_TENANT ?? "spineworkspace";
  const profile: UserProfile = "admin";
  return {
    userId: "preview-operator",
    tenantId,
    profile,
    platformOwner: resolvePlatformOwner(profile, tenantId),
    environment,
    via: "preview-default",
  };
}

/** Control Board boundary. Non-owners get 404: the surface does not exist for them. */
export async function requirePlatformOwner(): Promise<Viewer> {
  const viewer = await getViewer();
  if (!viewer || !viewer.platformOwner) notFound();
  return viewer;
}

/**
 * Console read permission. Guests may see the shell but not operational data;
 * every aggregation-layer read checks this before touching a source.
 */
export function canReadConsoleData(viewer: Viewer): boolean {
  return viewer.profile !== "guest";
}
