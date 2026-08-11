import { describe, expect, it } from "vitest";
import { getAllProjections, getProjection } from "./registry";
import type { ProjectionId } from "./types";

const minimumViews: Record<ProjectionId, number> = {
  founder: 10,
  sales: 10,
  cs: 12,
  marketing: 11,
  finance: 8,
  operations: 10,
  product: 10,
  engineering: 10,
  "account-success": 20,
  "technical-account-success": 10,
  "business-intelligence": 10,
  campaigns: 8,
  "knowledge-management": 8,
  revops: 10,
  support: 8,
  brandstore: 8,
  "book-of-records": 8,
  ops: 10,
};

const requiredViews: Partial<Record<ProjectionId, string[]>> = {
  founder: ["command-center", "company-health", "decisions", "risks"],
  sales: ["pipeline", "deals", "contacts", "activities", "analytics"],
  cs: ["portfolio", "account-360", "health", "renewals", "qbrs"],
  marketing: ["campaigns", "content", "social", "attribution", "analytics"],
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
  "business-intelligence": ["command-center", "metrics", "analytics", "data-sources", "iq-hub"],
  campaigns: ["campaigns", "content", "audiences", "attribution", "experiments"],
  revops: ["dashboard", "pipeline", "forecast", "funnel", "analytics"],
  support: ["dashboard", "tickets", "sla", "customers", "knowledge"],
  brandstore: ["brand-home", "brand-system", "asset-library", "templates", "guidelines"],
  "book-of-records": ["overview", "episodes", "decisions", "commitments", "learnings", "facts"],
  ops: ["command-center", "platform-health", "incidents", "deployments", "data-flow"],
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
