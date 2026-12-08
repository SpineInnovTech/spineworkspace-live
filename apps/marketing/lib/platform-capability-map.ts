/**
 * Marketing platform capability map.
 *
 * Every public /platform page states which Platform destination implements the capability it
 * advertises. Destinations are console routes (validated against the Platform navigation
 * catalogue by scripts/validate/check-marketing-platform-map.mjs) or the Workbench, which lives
 * on the workspace application. This map is an honesty audit, not navigation UI: a capability
 * is only listed here when a real destination exists in source.
 */
import map from "./platform-capability-map.json";

export type CapabilityDestination = {
  /** Console route, or a workspace-application path when `app` is "workspace". */
  route: string;
  label: string;
  app: "platform" | "workspace";
};

export type MarketingPlatformCapability = {
  /** What the marketing page advertises, in one line. */
  summary: string;
  destinations: CapabilityDestination[];
};

export type MarketingPlatformPath = keyof typeof map;

export const PLATFORM_CAPABILITY_MAP = map as Record<MarketingPlatformPath, MarketingPlatformCapability>;

export const MARKETING_PLATFORM_PATHS = Object.keys(map) as MarketingPlatformPath[];
