/**
 * Mock-validated fixtures for Account Success / TAM workbench UI.
 * Marked mock-validated — not production-verified Gateway reads.
 * Replace with authorized contract-backed loaders when account-360 / tam-onboarding publish.
 */

import type { AccountHealthShape } from "@/components/workbench-framework/AccountHealthCard";
import type { Entity360Shape } from "@/components/workbench-framework/Entity360";
import type { EvidenceItem } from "@/components/workbench-framework/EvidenceRail";
import type { TwinProposal } from "@/components/workbench-framework/TwinProposalPanel";

export type WorkbenchAccountFixture = {
  id: string;
  name: string;
  tier: string;
  arr: string;
  renewal: string;
  health: AccountHealthShape;
  entity360: Entity360Shape;
  evidence: EvidenceItem[];
  proposals: TwinProposal[];
};

export const MOCK_ACCOUNTS: Record<string, WorkbenchAccountFixture> = {
  "ACC-001": {
    id: "ACC-001",
    name: "Acme Corporation",
    tier: "Enterprise",
    arr: "$180K ARR",
    renewal: "2025-Q3",
    health: {
      overall: 87,
      trend: "up",
      adoption: 78,
      featureUsage: { used: 18, total: 24 },
      lastActivity: "2026-11-17T14:22:00Z",
      thresholds: { critical: 40, warning: 60, healthy: 80 },
    },
    entity360: {
      entity: {
        id: "ACC-001",
        name: "Acme Corporation",
        type: "account",
        status: "active",
        owner: "cs-owner@integratewise.ai",
        createdAt: "2024-03-12",
        updatedAt: "2026-11-17",
      },
      relationships: [
        { type: "contact", targetId: "CON-101", targetName: "Jordan Lee (CSM)", strength: 0.92 },
        { type: "opportunity", targetId: "OPP-44", targetName: "Renewal FY26", strength: 0.81 },
        { type: "ticket", targetId: "TKT-9021", targetName: "SSO setup assist", strength: 0.55 },
      ],
      events: [
        {
          id: "EVT-1",
          type: "usage",
          timestamp: "2026-11-16T09:00:00Z",
          description: "Weekly active seats crossed 120",
        },
        {
          id: "EVT-2",
          type: "decision",
          timestamp: "2026-11-10T16:30:00Z",
          description: "Expansion to Platform Admin module approved",
        },
      ],
      evidence: [
        {
          id: "EV-1",
          source: "crm",
          type: "renewal",
          timestamp: "2026-11-01",
          summary: "Q3 renewal amount locked at $180K",
        },
        {
          id: "EV-2",
          source: "product",
          type: "adoption",
          timestamp: "2026-11-15",
          summary: "18 of 24 published capabilities used in 30d",
        },
      ],
      projections: {
        healthScore: 87,
        churnRisk: "low",
        nextQbr: "2026-12-05",
      },
      twinProposals: [
        {
          id: "TP-1",
          title: "Schedule QBR with expansion brief",
          status: "pending",
          createdAt: "2026-11-17",
        },
      ],
    },
    evidence: [
      {
        id: "EV-M1",
        source: "fixture",
        type: "account-health",
        timestamp: "2026-11-18",
        summary: "Health score fixture for ACC-001 (mock-validated UI structure)",
        verified: "mock-validated",
        contractName: "account-360",
      },
      {
        id: "EV-P1",
        source: "gateway",
        type: "session",
        timestamp: "2026-11-17",
        summary: "Authenticated console session for viewer (production path exists)",
        verified: "production-verified",
      },
    ],
    proposals: [
      {
        id: "TP-1",
        title: "Schedule QBR with expansion brief",
        description:
          "Twin prepared a QBR agenda using renewal ARR, adoption, and open ticket evidence. Approval routes through Govern — this panel does not execute.",
        status: "pending",
        evidence: [
          { id: "EV-2", source: "product", summary: "18/24 capabilities used" },
          { id: "EV-1", source: "crm", summary: "Renewal locked $180K" },
        ],
        authorityChain: [
          { kind: "twin", name: "Workspace Twin", role: "propose" },
          { kind: "user", name: "CS Owner", role: "approve", narrowedBy: "account-scope ACC-001" },
          { kind: "workflow", name: "Govern", role: "execute-after-approval" },
        ],
        createdAt: "2026-11-17T12:00:00Z",
        expiresAt: "2026-11-24T12:00:00Z",
        requiredApprovals: 1,
        currentApprovals: 0,
      },
    ],
  },
  "ACC-002": {
    id: "ACC-002",
    name: "Globex Industries",
    tier: "Mid-Market",
    arr: "$42K ARR",
    renewal: "2025-Q1",
    health: {
      overall: 62,
      trend: "down",
      adoption: 45,
      featureUsage: { used: 9, total: 24 },
      lastActivity: "2026-11-02T08:11:00Z",
      thresholds: { critical: 40, warning: 60, healthy: 80 },
    },
    entity360: {
      entity: {
        id: "ACC-002",
        name: "Globex Industries",
        type: "account",
        status: "at-risk",
        owner: "tam@integratewise.ai",
        createdAt: "2025-01-08",
        updatedAt: "2026-11-12",
      },
      relationships: [
        { type: "contact", targetId: "CON-220", targetName: "Sam Rivera (Champion)", strength: 0.4 },
        { type: "ticket", targetId: "TKT-7702", targetName: "Onboarding blocked — SSO", strength: 0.88 },
      ],
      events: [
        {
          id: "EVT-3",
          type: "risk",
          timestamp: "2026-11-12T11:00:00Z",
          description: "Champion left company; adoption dropped two weeks",
        },
      ],
      evidence: [
        {
          id: "EV-3",
          source: "support",
          type: "escalation",
          timestamp: "2026-11-12",
          summary: "P1 onboarding blocker open 9 days",
        },
      ],
      projections: {
        healthScore: 62,
        churnRisk: "medium",
        nextCheckIn: "2026-11-19",
      },
      twinProposals: [
        {
          id: "TP-2",
          title: "Open TAM rescue plan",
          status: "pending",
          createdAt: "2026-11-12",
        },
      ],
    },
    evidence: [
      {
        id: "EV-M2",
        source: "fixture",
        type: "account-health",
        timestamp: "2026-11-18",
        summary: "Health score fixture for ACC-002 (mock-validated UI structure)",
        verified: "mock-validated",
        contractName: "account-360",
      },
      {
        id: "EV-M3",
        source: "fixture",
        type: "escalation",
        timestamp: "2026-11-12",
        summary: "Escalation list fixture — not production-verified",
        verified: "mock-validated",
        contractName: "tam-escalations",
      },
    ],
    proposals: [
      {
        id: "TP-2",
        title: "Open TAM rescue plan",
        description:
          "Propose a 14-day technical rescue: re-assign champion, clear SSO blocker, weekly adoption check-ins.",
        status: "pending",
        evidence: [{ id: "EV-3", source: "support", summary: "P1 onboarding blocker open 9 days" }],
        authorityChain: [
          { kind: "twin", name: "Workspace Twin", role: "propose" },
          { kind: "user", name: "TAM", role: "approve", narrowedBy: "account-scope ACC-002" },
          { kind: "workflow", name: "Govern", role: "execute-after-approval" },
        ],
        createdAt: "2026-11-12T15:00:00Z",
        requiredApprovals: 1,
        currentApprovals: 0,
      },
    ],
  },
};

export function listMockAccounts(): WorkbenchAccountFixture[] {
  return Object.values(MOCK_ACCOUNTS);
}

export function getMockAccount(accountId: string): WorkbenchAccountFixture | null {
  return MOCK_ACCOUNTS[accountId] ?? null;
}
