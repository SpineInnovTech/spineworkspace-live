/**
 * Platform Facade — Entry Point
 *
 * Import from here in all UI components. When the real gateway is
 * available, swap mockPlatform for realPlatform — the UI changes nothing.
 */

export * from "./types";
export { SpinePlatform as platform } from "./spine-platform";
export { mockPlatform } from "./mock-adapter";

// ─── Context lens definitions ────────────────────────────────────────────────
// These define the "lenses" the user can switch between in the workbench.
// Each lens is a filtered view of the same entity corpus.

import type { ContextLens, EntityType } from "./types";

export const CONTEXT_LENSES: ContextLens[] = [
  {
    id: "revenue",
    label: "Revenue",
    icon: "TrendingUp",
    entityTypes: ["lead", "opportunity", "deal"],
    color: "var(--iw-gold)",
  },
  {
    id: "customer-success",
    label: "Customer Success",
    icon: "Heart",
    entityTypes: ["account", "customer"],
    color: "var(--iw-forest-bright)",
  },
  {
    id: "pipeline",
    label: "Pipeline",
    icon: "GitBranch",
    entityTypes: ["opportunity", "deal"],
    color: "var(--iw-forest-mid)",
  },
  {
    id: "work",
    label: "Work Items",
    icon: "CheckSquare",
    entityTypes: ["work-item", "ticket"],
    color: "var(--iw-slate)",
  },
];

// The default entity type for each lens
export const LENS_DEFAULT_ENTITY: Record<string, EntityType> = {
  revenue: "lead",
  "customer-success": "account",
  pipeline: "opportunity",
  work: "work-item",
};

// Human-readable stage labels per entity type
export const ENTITY_STAGE_FILTERS: Record<string, Array<{ id: string; label: string }>> = {
  lead: [
    { id: "all", label: "All" },
    { id: "new", label: "New" },
    { id: "contacted", label: "Contacted" },
    { id: "qualified", label: "Qualified" },
    { id: "converted", label: "Converted" },
    { id: "lost", label: "Unqualified" },
  ],
  account: [
    { id: "all", label: "All" },
    { id: "active", label: "Active" },
    { id: "onboarding", label: "Onboarding" },
    { id: "at-risk", label: "At Risk" },
    { id: "churned", label: "Churned" },
  ],
  opportunity: [
    { id: "all", label: "All" },
    { id: "discovery", label: "Discovery" },
    { id: "proposal", label: "Proposal" },
    { id: "negotiation", label: "Negotiation" },
    { id: "won", label: "Won" },
    { id: "lost_deal", label: "Lost" },
  ],
  "work-item": [
    { id: "all", label: "All" },
    { id: "open", label: "Open" },
    { id: "in-progress", label: "In Progress" },
    { id: "review", label: "Review" },
    { id: "done", label: "Done" },
  ],
};
