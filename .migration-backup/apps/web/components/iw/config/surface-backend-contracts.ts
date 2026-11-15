import { FRONTEND_BACKEND_TABLE_MAP } from "@/components/iw/config/spine-table-map";

export type SurfaceAvailability = "mandatory" | "extension";

export interface SurfaceBackendContract {
  navId: string;
  route: string;
  projectionId: string;
  primaryEntityType?: string;
  primaryTable?: string;
  supportingTables: string[];
  requiredCapabilities: string[];
  subscribedEvents: string[];
  availability: SurfaceAvailability;
}

const MANDATORY_SURFACES = new Set([
  "home",
  "inbox",
  "tasks",
  "my-queue",
  "approvals",
  "notifications",
  "activity-feed",
  "chat",
  "knowledge-base",
  "work-view-template",
  "memory-continuity",
  "governance",
  "observability",
  "security",
]);

function toCapabilityToken(value: string) {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ".")
    .replace(/^\.+|\.+$/g, "");
}

function toProjectionId(navId: string) {
  if (navId === "work-view-template") return "work.view-template";
  return `workspace.${toCapabilityToken(navId)}`;
}

export const SURFACE_BACKEND_CONTRACTS: SurfaceBackendContract[] = FRONTEND_BACKEND_TABLE_MAP.map(
  (mapping) => {
    const token = toCapabilityToken(mapping.navId);
    const requiredCapabilities =
      mapping.writes === "read/write"
        ? [`surface.${token}.read`, `surface.${token}.write`]
        : [`surface.${token}.read`];

    return {
      navId: mapping.navId,
      route: `/workspace#${mapping.navId}`,
      projectionId: toProjectionId(mapping.navId),
      primaryEntityType:
        mapping.surfaceType === "timeline"
          ? "event"
          : mapping.surfaceType === "chat"
            ? "message"
            : mapping.surfaceType === "approval"
              ? "approval"
              : "record",
      primaryTable: mapping.primaryTable,
      supportingTables: mapping.supportingTables,
      requiredCapabilities,
      subscribedEvents: [
        `${toProjectionId(mapping.navId)}.snapshot`,
        `${toProjectionId(mapping.navId)}.updated`,
        `${toProjectionId(mapping.navId)}.invalidated`,
      ],
      availability: MANDATORY_SURFACES.has(mapping.navId) ? "mandatory" : "extension",
    };
  }
);
