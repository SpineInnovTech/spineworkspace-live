import { describe, expect, it } from "vitest";
import { getAllProjections, getProjection } from "./registry";
import type { ProjectionId } from "./types";

const minimumViews: Record<ProjectionId, number> = {
  founderops: 10,
  sales: 10,
  "account-success": 20,
  "technical-account-success": 10,
  businessops: 7,
  finance: 8,
  revops: 6,
  marketing: 11,
  content: 4,
  service: 5,
  productengineering: 9,
  personal: 4,
  humanresources: 4,
  legal: 5,
  support: 8,
  ops: 10,
  brandstore: 8,
  orgmemory: 8,
};

const requiredViews: Partial<Record<ProjectionId, string[]>> = {
  founderops: ["command-center", "company-health", "decisions", "risks"],
  sales: ["pipeline", "deals", "contacts", "activities", "analytics"],
  "account-success": [
    "cs-today",
    "account-master",
    "account-health",
    "renewals",
    "success-plans",
    "risk-register",
  ],
  "technical-account-success": [
    "accounts",
    "implementation-health",
    "integration-health",
    "technical-reviews",
    "escalations",
  ],
  businessops: ["dashboard", "projects", "utilization", "sla", "exceptions"],
  finance: ["dashboard", "revenue", "expenses", "invoices", "reports"],
  revops: ["dashboard", "pipeline", "forecast", "quota", "handoff"],
  marketing: ["campaigns", "content", "social", "attribution", "analytics"],
  content: ["dashboard", "articles", "calendar", "analytics"],
  service: ["dashboard", "tickets", "customers", "knowledge", "csat"],
  productengineering: ["dashboard", "roadmap", "features", "sprints", "deployments"],
  personal: ["dashboard", "tasks", "notes", "calendar"],
  humanresources: ["dashboard", "employees", "positions", "benefits"],
  legal: ["dashboard", "contracts", "compliance", "risk", "regulatory"],
  support: ["dashboard", "tickets", "sla", "customers", "knowledge"],
  ops: ["command-center", "platform-health", "incidents", "deployments", "data-flow"],
  brandstore: ["brand-home", "brand-system", "asset-library", "templates", "guidelines"],
  orgmemory: ["overview", "episodes", "decisions", "commitments", "learnings", "facts"],
};

describe("completed projection registry", () => {
  it("gives every projection a materially complete donor-derived view inventory", () => {
    const projections = getAllProjections();
    expect(projections).toHaveLength(18);

    for (const projection of projections) {
      expect(projection.views.length, projection.id).toBeGreaterThanOrEqual(
        minimumViews[projection.id]
      );
      expect(projection.donors?.length ?? 0, `${projection.id} donors`).toBeGreaterThan(0);
    }
  });

  it("keeps view paths unique within each projection", () => {
    for (const projection of getAllProjections()) {
      const paths = projection.views.map((view) => view.path);
      expect(new Set(paths).size, projection.id).toBe(paths.length);
    }
  });

  it("preserves the key donor-app work surfaces", () => {
    for (const [projectionId, paths] of Object.entries(requiredViews)) {
      const projection = getProjection(projectionId as ProjectionId);
      const actual = new Set(projection.views.map((view) => view.path));
      for (const path of paths ?? [])
        expect(actual.has(path), `${projectionId}/${path}`).toBe(true);
    }
  });

  it("tracks donor provenance on imported views", () => {
    for (const projection of getAllProjections()) {
      for (const view of projection.views) {
        if (projection.id === "sales" && view.id === "opportunities") continue;
        expect(view.source?.donorId, `${projection.id}/${view.path}`).toBeTruthy();
        expect(view.source?.sourcePath, `${projection.id}/${view.path}`).toBeTruthy();
      }
    }
  });

  it("equips every projection with skills, agents, and workflows", () => {
    for (const projection of getAllProjections()) {
      expect(projection.skills.length, `${projection.id} skills`).toBeGreaterThanOrEqual(1);
      expect(projection.agents.length, `${projection.id} agents`).toBeGreaterThanOrEqual(1);
      expect(projection.workflows.length, `${projection.id} workflows`).toBeGreaterThanOrEqual(1);
      for (const skill of projection.skills) {
        expect(skill.id).toBeTruthy();
        expect(skill.label).toBeTruthy();
        expect(skill.capabilityRef).toBeTruthy();
      }
      for (const agent of projection.agents) {
        expect(agent.id).toBeTruthy();
        expect(agent.label).toBeTruthy();
        expect(agent.capabilityRef).toBeTruthy();
      }
      for (const workflow of projection.workflows) {
        expect(workflow.id).toBeTruthy();
        expect(workflow.label).toBeTruthy();
        expect(workflow.trigger).toBeTruthy();
      }
    }
  });
});
