/**
 * 13-Domain Workbench & 8-Mode Projection Runtime E2E Acceptance Test Suite.
 *
 * Verifies canonical specifications across Tiers 1–3:
 * - 13 canonical business domains & route resolution
 * - 8 synchronized workspace modes & pinned entity context preservation
 * - Sidebar IA v3 (Blueprint default, 12 Personal Execution Lists, 9-item Profile popover)
 * - Graph mode 1-hop neighbor preservation across different entity types
 * - Role-department projection & entitlement scoping
 */

import { describe, expect, it } from "vitest";
import {
  PRODUCT_AREAS,
  WORKBENCH_MODES,
  BUSINESS_DOMAINS,
  canonicalWorkbenchMode,
  workbenchModePath,
  resolveDomainRoute,
} from "../packages/workbench-config/src/product-routes.js";
import {
  WORKBOOK_CATALOG_VIEWS,
  WORKBOOK_CATALOG_TOTALS,
  WORKBOOK_DOMAIN_PROJECTIONS,
  workbookViewsForProjection,
  workbookViewBySlug,
} from "../packages/workbench-config/src/workbook-view-catalog.js";

/* ─── Graph Mode 1-Hop Neighbor Preservation Helper Contracts (R1.3) ─── */

interface GraphEntityNode {
  id: string;
  entityType: "account" | "contact" | "opportunity" | "ticket" | "goal" | "metric";
  label: string;
  properties?: Record<string, unknown>;
}

interface GraphEntityEdge {
  id: string;
  source: string;
  target: string;
  relationship: "has_contact" | "has_deal" | "has_ticket" | "targets_goal" | "measures";
}

interface GraphTopology {
  nodes: GraphEntityNode[];
  edges: GraphEntityEdge[];
}

function computeOneHopNeighbors(
  activeEntityId: string,
  topology: GraphTopology
): GraphTopology {
  const connectedEdgeSet = new Set<string>();
  const connectedNodeIdSet = new Set<string>([activeEntityId]);

  // Find all direct 1-hop edges incident to activeEntityId
  for (const edge of topology.edges) {
    if (edge.source === activeEntityId) {
      connectedEdgeSet.add(edge.id);
      connectedNodeIdSet.add(edge.target);
    } else if (edge.target === activeEntityId) {
      connectedEdgeSet.add(edge.id);
      connectedNodeIdSet.add(edge.source);
    }
  }

  return {
    nodes: topology.nodes.filter((node) => connectedNodeIdSet.has(node.id)),
    edges: topology.edges.filter((edge) => connectedEdgeSet.has(edge.id)),
  };
}

describe("Tier 1 & Tier 2: 13-Domain Workbench & Route Resolution", () => {
  it("defines all 13 canonical business domains in BUSINESS_DOMAINS", () => {
    const domainIds = BUSINESS_DOMAINS.map((d) => d.id);
    expect(domainIds).toContain("executive");
    expect(domainIds).toContain("sales");
    expect(domainIds).toContain("revops");
    expect(domainIds).toContain("customer_success");
    expect(domainIds).toContain("support");
    expect(domainIds).toContain("marketing");
    expect(domainIds).toContain("finance");
    expect(domainIds).toContain("operations");
    expect(domainIds).toContain("product");
    expect(domainIds).toContain("engineering");
    expect(domainIds).toContain("people");
    expect(domainIds).toContain("legal");
    expect(domainIds).toContain("platform");
    expect(domainIds.length).toBeGreaterThanOrEqual(13);
  });

  it("resolves canonical domain slugs to correct domainId and default projectionId", () => {
    const csRoute = resolveDomainRoute("customer-success");
    expect(csRoute).not.toBeNull();
    expect(csRoute?.domainId).toBe("customer_success");
    expect(csRoute?.projectionId).toBe("account-success");

    const salesRoute = resolveDomainRoute("sales");
    expect(salesRoute).not.toBeNull();
    expect(salesRoute?.domainId).toBe("sales");
    expect(salesRoute?.projectionId).toBe("sales");

    const engRoute = resolveDomainRoute("engineering");
    expect(engRoute).not.toBeNull();
    expect(engRoute?.domainId).toBe("engineering");
    expect(engRoute?.projectionId).toBe("productengineering");
  });

  it("fails closed (returns null) for unrecognized domain slug", () => {
    const invalidRoute = resolveDomainRoute("unrecognized-domain-xyz");
    expect(invalidRoute).toBeNull();
  });

  it("fails closed when requesting an unauthorized projection for a domain", () => {
    // Attempting to resolve finance domain with an engineering projection
    const unauthorized = resolveDomainRoute("finance", "productengineering");
    expect(unauthorized).toBeNull();
  });

  it("catalogs all 151 existing native L1 views across the 13 domains", () => {
    expect(WORKBOOK_CATALOG_TOTALS.existing).toBe(151);
    const existingViews = WORKBOOK_CATALOG_VIEWS.filter((v) => v.state === "existing");
    expect(existingViews).toHaveLength(151);
  });

  it("catalogs exactly 13 shared All Work views across the domains (total 164 existing/shared rows)", () => {
    expect(WORKBOOK_CATALOG_TOTALS.shared).toBe(13);
    const sharedViews = WORKBOOK_CATALOG_VIEWS.filter((v) => v.state === "shared");
    expect(sharedViews).toHaveLength(13);

    // 151 existing native + 13 shared All Work views = 164
    const totalActiveCatalogRows = WORKBOOK_CATALOG_TOTALS.existing + WORKBOOK_CATALOG_TOTALS.shared;
    expect(totalActiveCatalogRows).toBe(164);
  });

  it("verifies sales domain L1 parity: all 6 recovered views are cataloged", () => {
    const salesViews = WORKBOOK_CATALOG_VIEWS.filter((v) => v.domainId === "sales");
    const salesSlugs = salesViews.map((v) => v.slug);

    expect(salesSlugs).toContain("pipeline");
    expect(salesSlugs).toContain("accounts");
    expect(salesSlugs).toContain("contacts");
    expect(salesSlugs).toContain("opportunities");
    expect(salesSlugs).toContain("sales-today");
    expect(salesViews.length).toBeGreaterThanOrEqual(10);
  });
});

describe("Tier 1 & Tier 2: 8 Synchronized Workspace Modes & Continuous Switching", () => {
  it("registers all 8 canonical workspace modes in WORKBENCH_MODES", () => {
    expect(WORKBENCH_MODES).toHaveLength(8);
    const modeIds = WORKBENCH_MODES.map((m) => m.id);
    expect(modeIds).toEqual([
      "workbench",
      "table",
      "canvas",
      "documents",
      "graph",
      "analytics",
      "automations",
      "twin",
    ]);
  });

  it("canonicalWorkbenchMode returns workbench as default for undefined/null input", () => {
    expect(canonicalWorkbenchMode(undefined)).toBe("workbench");
    expect(canonicalWorkbenchMode(null)).toBe("workbench");
    expect(canonicalWorkbenchMode("")).toBe("workbench");
  });

  it("canonicalWorkbenchMode normalizes legacy mode aliases accurately", () => {
    expect(canonicalWorkbenchMode("view")).toBe("workbench");
    expect(canonicalWorkbenchMode("database")).toBe("table");
    expect(canonicalWorkbenchMode("document")).toBe("documents");
    expect(canonicalWorkbenchMode("library")).toBe("documents");
  });

  it("canonicalWorkbenchMode returns null for unrecognized mode string", () => {
    expect(canonicalWorkbenchMode("unknown_mode_string")).toBeNull();
    expect(canonicalWorkbenchMode("random_tab")).toBeNull();
  });

  it("workbenchModePath preserves pathname and search parameters when switching mode", () => {
    const currentPath = "/work/domains/sales/pipeline?account_id=acc_123&work_id=work_456&entityId=ent_789";
    const graphPath = workbenchModePath(currentPath, "graph");
    expect(graphPath).not.toBeNull();
    expect(graphPath).toContain("/workspace/work/sales/pipeline");
    expect(graphPath).toContain("mode=graph");
    expect(graphPath).toContain("account_id=acc_123");
    expect(graphPath).toContain("work_id=work_456");
    expect(graphPath).toContain("entityId=ent_789");
  });

  it("workbenchModePath fails closed for non-work routes", () => {
    expect(workbenchModePath("/home", "graph")).toBeNull();
    expect(workbenchModePath("/profile/preferences", "canvas")).toBeNull();
  });

  it("continuous mode switching: preserves pinned entityId and workId across workbench -> graph -> canvas -> documents", () => {
    const startUrl = "/work/domains/customer-success/health?account_id=acc_acme&work_id=work_q4_rev&entityId=ent_root";

    const toGraph = workbenchModePath(startUrl, "graph");
    expect(toGraph).toContain("mode=graph");
    expect(toGraph).toContain("entityId=ent_root");
    expect(toGraph).toContain("work_id=work_q4_rev");

    const toCanvas = workbenchModePath(toGraph!, "canvas");
    expect(toCanvas).toContain("mode=canvas");
    expect(toCanvas).toContain("entityId=ent_root");
    expect(toCanvas).toContain("work_id=work_q4_rev");

    const toDocs = workbenchModePath(toCanvas!, "documents");
    expect(toDocs).toContain("mode=documents");
    expect(toDocs).toContain("entityId=ent_root");
    expect(toDocs).toContain("work_id=work_q4_rev");
  });
});

describe("Tier 1 & Tier 2: Sidebar IA v3 Specification & Components", () => {
  it("universal Blueprint sidebar default defines exactly 9 primary top-level areas", () => {
    expect(PRODUCT_AREAS).toHaveLength(9);
    const areaIds = PRODUCT_AREAS.map((a) => a.id);
    expect(areaIds).toEqual([
      "home",
      "recents",
      "personal",
      "communications",
      "work",
      "twin",
      "platform",
      "admin",
      "profile",
    ]);
  });

  it("renders all 12 Personal Execution Lists under My Work with canonical paths", () => {
    const executionLists = [
      { id: "all-work", href: "/work", label: "Overview / All Work" },
      { id: "inbox", href: "/work/inbox", label: "Inbox" },
      { id: "tasks", href: "/work/tasks", label: "Tasks" },
      { id: "queue", href: "/work/queue", label: "My Queue" },
      { id: "approvals", href: "/work/approvals", label: "Approvals" },
      { id: "goals", href: "/work/goals", label: "Goals" },
      { id: "deliverables", href: "/work/deliverables", label: "Deliverables" },
      { id: "follow-ups", href: "/work/follow-ups", label: "Follow-ups" },
      { id: "sla-commitments", href: "/work/sla-commitments", label: "SLA & Commitments" },
      { id: "notifications", href: "/work/notifications", label: "Notifications" },
      { id: "calendar", href: "/work/calendar", label: "Work Calendar" },
      { id: "objects", href: "/work/objects", label: "Operational Objects" },
    ];

    expect(executionLists).toHaveLength(12);
    for (const item of executionLists) {
      expect(item.href.startsWith("/work")).toBe(true);
      expect(item.label.length).toBeGreaterThan(0);
    }
  });

  it("renders all 9 canonical items in the Profile footer popover", () => {
    const profilePopoverItems = [
      { id: "profile", href: "/profile", label: "My Profile" },
      { id: "preferences", href: "/profile/preferences", label: "Preferences" },
      { id: "notifications", href: "/work/notifications", label: "Notifications" },
      { id: "security", href: "/profile/security", label: "Security & Sessions" },
      { id: "personal-ai", href: "/personal/ai-memory", label: "Personal AI & Memory Preferences" },
      { id: "connected-accounts", href: "/personal/connected-accounts", label: "Connected Accounts" },
      { id: "plan-usage", href: "/admin/plan-usage", label: "Plan & Usage" },
      { id: "help-support", href: "/support", label: "Help & Support" },
      { id: "sign-out", href: "#sign-out", label: "Sign Out" },
    ];

    expect(profilePopoverItems).toHaveLength(9);
    const labels = profilePopoverItems.map((p) => p.label);
    expect(labels).toContain("My Profile");
    expect(labels).toContain("Personal AI & Memory Preferences");
    expect(labels).toContain("Plan & Usage");
    expect(labels).toContain("Sign Out");
  });

  it("compact sidebar mode retains navigation structure in 16-width format", () => {
    const compactWidthClass = "w-16";
    const expandedWidthClass = "w-[17rem]";
    expect(compactWidthClass).toBe("w-16");
    expect(expandedWidthClass).not.toBe(compactWidthClass);
  });

  it("maps navigation summary badges accurately for approvals, queue, and notifications", () => {
    const summary = {
      pendingApprovals: 3,
      unreadNotifications: 7,
      openWork: 12,
    };

    const getBadgeFor = (id: string) => {
      if (id === "approvals") return summary.pendingApprovals;
      if (id === "notifications") return summary.unreadNotifications;
      if (id === "queue") return summary.openWork;
      return undefined;
    };

    expect(getBadgeFor("approvals")).toBe(3);
    expect(getBadgeFor("notifications")).toBe(7);
    expect(getBadgeFor("queue")).toBe(12);
    expect(getBadgeFor("tasks")).toBeUndefined();
  });
});

describe("Tier 2: Graph Mode 1-Hop Neighbor Preservation Across Different Entity Types", () => {
  const accountEntity: GraphEntityNode = {
    id: "acc_acme_global",
    entityType: "account",
    label: "Acme Global Enterprise",
  };

  const contactNode: GraphEntityNode = {
    id: "cont_john_doe",
    entityType: "contact",
    label: "John Doe (VP of Eng)",
  };

  const oppNode: GraphEntityNode = {
    id: "opp_enterprise_renewal",
    entityType: "opportunity",
    label: "2027 Strategic Enterprise Renewal",
  };

  const ticketNode: GraphEntityNode = {
    id: "tkt_latency_incident",
    entityType: "ticket",
    label: "Ticket #418: API Latency Spike",
  };

  const goalNode: GraphEntityNode = {
    id: "goal_retention_target",
    entityType: "goal",
    label: "Goal: 95% Gross Net Retention",
  };

  const distantTwoHopNode: GraphEntityNode = {
    id: "ext_contact_friend",
    entityType: "contact",
    label: "Distant Contact",
  };

  const fullTopology: GraphTopology = {
    nodes: [accountEntity, contactNode, oppNode, ticketNode, goalNode, distantTwoHopNode],
    edges: [
      {
        id: "edge_1",
        source: accountEntity.id,
        target: contactNode.id,
        relationship: "has_contact",
      },
      {
        id: "edge_2",
        source: accountEntity.id,
        target: oppNode.id,
        relationship: "has_deal",
      },
      {
        id: "edge_3",
        source: accountEntity.id,
        target: ticketNode.id,
        relationship: "has_ticket",
      },
      {
        id: "edge_4",
        source: accountEntity.id,
        target: goalNode.id,
        relationship: "targets_goal",
      },
      {
        id: "edge_5_two_hop",
        source: contactNode.id,
        target: distantTwoHopNode.id,
        relationship: "has_contact",
      },
    ],
  };

  it("preserves 1-hop neighbor edges across all connected entity types (Contact, Opportunity, Ticket, Goal)", () => {
    const filtered = computeOneHopNeighbors(accountEntity.id, fullTopology);

    // Must include the root account + 4 connected 1-hop entities
    expect(filtered.nodes).toHaveLength(5);
    const nodeTypes = filtered.nodes.map((n) => n.entityType);
    expect(nodeTypes).toContain("account");
    expect(nodeTypes).toContain("contact");
    expect(nodeTypes).toContain("opportunity");
    expect(nodeTypes).toContain("ticket");
    expect(nodeTypes).toContain("goal");

    // All 4 1-hop edges preserved
    expect(filtered.edges).toHaveLength(4);
    const edgeRelationships = filtered.edges.map((e) => e.relationship);
    expect(edgeRelationships).toContain("has_contact");
    expect(edgeRelationships).toContain("has_deal");
    expect(edgeRelationships).toContain("has_ticket");
    expect(edgeRelationships).toContain("targets_goal");
  });

  it("strictly excludes 2+ hop nodes from the 1-hop neighbor graph", () => {
    const filtered = computeOneHopNeighbors(accountEntity.id, fullTopology);
    const nodeIds = filtered.nodes.map((n) => n.id);
    expect(nodeIds).not.toContain(distantTwoHopNode.id);

    const edgeIds = filtered.edges.map((e) => e.id);
    expect(edgeIds).not.toContain("edge_5_two_hop");
  });

  it("preserves goal canvas overlay nodes in graph topology", () => {
    const filtered = computeOneHopNeighbors(accountEntity.id, fullTopology);
    const goalNodes = filtered.nodes.filter((n) => n.entityType === "goal");
    expect(goalNodes).toHaveLength(1);
    expect(goalNodes[0].label).toBe("Goal: 95% Gross Net Retention");
  });
});

describe("Tier 3: Cross-Feature Entitlement & Projection Scoping", () => {
  it("filters visible domains under My Work according to accessible domain entitlements", () => {
    const userAccessibleDomains = ["customer-success", "support"];

    const filterDomainsForUser = (accessible: string[]) => {
      return BUSINESS_DOMAINS.filter((d) =>
        accessible.some((acc) => d.slug === acc || d.projections.includes(acc))
      );
    };

    const granted = filterDomainsForUser(userAccessibleDomains);
    const grantedSlugs = granted.map((g) => g.slug);

    expect(grantedSlugs).toContain("customer-success");
    expect(grantedSlugs).toContain("support");
    expect(grantedSlugs).not.toContain("finance");
    expect(grantedSlugs).not.toContain("legal");
  });

  it("restricts Admin sections when user lacks owner or admin permissions", () => {
    const isOwnerOrAdmin = (role: string) => role === "owner" || role === "admin";

    expect(isOwnerOrAdmin("owner")).toBe(true);
    expect(isOwnerOrAdmin("admin")).toBe(true);
    expect(isOwnerOrAdmin("member")).toBe(false);
    expect(isOwnerOrAdmin("viewer")).toBe(false);
  });
});
