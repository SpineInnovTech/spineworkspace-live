/**
 * TAM workbench fixtures — mock-validated only.
 * Contracts: tam-workbench, tam-onboarding, tam-escalations (unpublished).
 */

export type TamOnboardingPlan = {
  id: string;
  accountId: string;
  accountName: string;
  stage: "discovery" | "configuration" | "validation" | "go-live" | "blocked";
  owner: string;
  milestones: Array<{ id: string; title: string; due: string; done: boolean }>;
  blockers: string[];
};

export type TamEscalation = {
  id: string;
  accountId: string;
  accountName: string;
  severity: "p1" | "p2" | "p3";
  title: string;
  openedAt: string;
  slaDueAt: string;
  status: "open" | "mitigating" | "resolved";
};

export type TamImplementation = {
  id: string;
  accountId: string;
  accountName: string;
  progressPct: number;
  workstream: string;
  nextGate: string;
};

export const TAM_ONBOARDING: TamOnboardingPlan[] = [
  {
    id: "ONB-1",
    accountId: "ACC-002",
    accountName: "Globex Industries",
    stage: "blocked",
    owner: "tam@integratewise.ai",
    milestones: [
      { id: "M1", title: "SSO design", due: "2026-11-01", done: true },
      { id: "M2", title: "SSO production cutover", due: "2026-11-10", done: false },
      { id: "M3", title: "Admin training", due: "2026-11-20", done: false },
    ],
    blockers: ["IdP metadata mismatch — waiting on customer IT"],
  },
  {
    id: "ONB-2",
    accountId: "ACC-001",
    accountName: "Acme Corporation",
    stage: "go-live",
    owner: "tam@integratewise.ai",
    milestones: [
      { id: "M1", title: "Workspace bootstrap", due: "2026-10-01", done: true },
      { id: "M2", title: "Connector pack", due: "2026-10-15", done: true },
      { id: "M3", title: "Go-live checklist", due: "2026-11-05", done: true },
    ],
    blockers: [],
  },
];

export const TAM_ESCALATIONS: TamEscalation[] = [
  {
    id: "ESC-7702",
    accountId: "ACC-002",
    accountName: "Globex Industries",
    severity: "p1",
    title: "Onboarding blocked — SSO",
    openedAt: "2026-11-03T10:00:00Z",
    slaDueAt: "2026-11-04T10:00:00Z",
    status: "mitigating",
  },
  {
    id: "ESC-8811",
    accountId: "ACC-001",
    accountName: "Acme Corporation",
    severity: "p3",
    title: "Export format clarification",
    openedAt: "2026-11-15T14:00:00Z",
    slaDueAt: "2026-11-22T14:00:00Z",
    status: "open",
  },
];

export const TAM_IMPLEMENTATIONS: TamImplementation[] = [
  {
    id: "IMP-1",
    accountId: "ACC-001",
    accountName: "Acme Corporation",
    progressPct: 92,
    workstream: "Platform Admin module expansion",
    nextGate: "QBR 2026-12-05",
  },
  {
    id: "IMP-2",
    accountId: "ACC-002",
    accountName: "Globex Industries",
    progressPct: 38,
    workstream: "Core SSO + seat rollout",
    nextGate: "SSO cutover unblocked",
  },
];
