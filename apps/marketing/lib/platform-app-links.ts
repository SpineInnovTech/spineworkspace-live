import { SITE_LINKS } from "./site-links";

/**
 * One Auth hands a person from the marketing site to another app, so marketing
 * never needs an app host. The hand-off path is served by the app origin.
 */
export function platformHandoffUrl(target: "integrations" | "marketplace"): string {
  return `${SITE_LINKS.app}/auth/platform?target=${target}`;
}

export const CONNECTOR_MARKETPLACE_URL = platformHandoffUrl("marketplace");

export type PlatformAppLink = {
  id: string;
  name: string;
  summary: string;
  platformAppId?: "platform" | "agentic-home";
  status: "live" | "coming";
  href: string | null;
};

/** Every platform app the marketing site may offer, and how to reach it. */
export const PLATFORM_APP_LINKS: readonly PlatformAppLink[] = [
  {
    id: "human-workbench",
    name: "Human Workbench",
    summary: "Where people work: Work, approvals and business context.",
    status: "live",
    href: SITE_LINKS.login,
  },
  {
    id: "platform-console",
    name: "Platform Console",
    summary: "Integrate, configure and govern the platform.",
    platformAppId: "platform",
    status: "live",
    href: platformHandoffUrl("integrations"),
  },
  {
    id: "agentic-home",
    name: "Agentic Home",
    summary: "Where your Twin and agents work.",
    platformAppId: "agentic-home",
    status: "coming",
    href: null,
  },
  {
    id: "spine-network",
    name: "Spine Network",
    summary: "Connect Claude, ChatGPT and other AI hosts over MCP.",
    status: "live",
    href: "/platform/spine-network",
  },
  {
    id: "documentation",
    name: "Documentation",
    summary: "Guides and API reference.",
    status: "live",
    href: SITE_LINKS.documentation,
  },
];

/** Platform apps that are deliberately not offered to customers. */
export const EXCLUDED_PLATFORM_APPS: Readonly<Record<string, string>> = {
  admin: "Internal Spine InnovTech operations console; not offered to customers.",
};
