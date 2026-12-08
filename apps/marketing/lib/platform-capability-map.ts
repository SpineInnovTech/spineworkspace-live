/**
 * Marketing capability and availability map.
 *
 * Every capability-claiming marketing page states which Platform destination implements what it
 * advertises and how available that capability is. `preview` means implemented in source and bound
 * to a real destination but not yet proven on a deployed estate; `planned` means no operational
 * destination exists yet; `available` requires deployment verification before use. Editorial pages
 * that claim no platform capability are listed with the reason they are out of scope, and dynamic
 * templates are named explicitly.
 *
 * The validator (scripts/validate/check-marketing-platform-map.mjs) enforces coverage: every
 * marketing page is a capability page, an informational page or a declared template; every
 * platform destination is a bound Console route; every workspace destination stays on the
 * workspace application.
 */
import map from "./platform-capability-map.json";

export type AvailabilityState = "available" | "preview" | "planned" | "restricted" | "unsupported";

export type CapabilityAvailability = {
  state: AvailabilityState;
  basis: string;
};

export type CapabilityDestination = {
  /** Console route, or a workspace-application path when `app` is "workspace". */
  route: string;
  label: string;
  app: "platform" | "workspace";
};

export type MarketingCapability = {
  /** What the marketing page advertises, in one line. */
  summary: string;
  availability: CapabilityAvailability;
  destinations: CapabilityDestination[];
};

export type MarketingPlatformPath = keyof typeof map.platformPages;

export const PLATFORM_CAPABILITY_MAP = map.platformPages as Record<MarketingPlatformPath, MarketingCapability>;
export const MARKETING_PLATFORM_PATHS = Object.keys(map.platformPages) as MarketingPlatformPath[];

export const MARKETING_CAPABILITY_PAGES = map.marketingPages as Record<string, MarketingCapability>;
export const MARKETING_CAPABILITY_PATHS = Object.keys(map.marketingPages);

export const MARKETING_INFORMATIONAL_PAGES = map.informationalPages as Record<string, string>;

export const MARKETING_DYNAMIC_TEMPLATES = map.dynamicTemplates as readonly string[];
