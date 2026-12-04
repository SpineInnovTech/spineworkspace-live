/**
 * S026 Platform Home — static content only. Every number on Platform Home comes from the
 * Gateway-backed Board overview or the approval queue; nothing here is data.
 */

export const PLATFORM_HOME_IDS = {
  screen: "S026",
  page: "PL01",
  approvalReviewScreen: "S233",
} as const;

export const quickStart = [
  { href: "/integrate", label: "Connect a system" },
  { href: "/capabilities/mcp-marketplace", label: "Browse the MCP Marketplace" },
  { href: "/govern", label: "Review approvals and policy" },
  { href: "/readiness", label: "Review the activation checklist" },
];
