export const DOMAINS = [
  "All",
  "Founder",
  "Sales",
  "Marketing",
  "Customer Success",
  "Operations",
  "Technology",
  "Finance",
  "Administration",
] as const;

export type Domain = (typeof DOMAINS)[number];
export type WorkDomain = Exclude<Domain, "All">;
export type WorkbenchView = "today" | "content" | "approvals";

export interface PriorityWork {
  id: string;
  title: string;
  domain: WorkDomain;
  source: string;
  evidence: string;
  state: "ready" | "review" | "blocked" | "in-progress";
  updated: string;
  requiresApproval: boolean;
}

export interface Approval {
  id: string;
  action: string;
  target: string;
  version: string;
  status: "pending" | "approved" | "declined";
  evidence: string[];
  preparedBy: string;
  preparedAt: string;
}

export interface ConnectedSource {
  id: string;
  name: string;
  state: "seeded" | "connected" | "attention";
  lastSync: string;
}

export interface ContentSection {
  heading: string;
  body: string;
}

export interface ContentItem {
  id: string;
  title: string;
  type: string;
  domain: WorkDomain;
  audience: string;
  objective: string;
  status: "ready-for-review" | "draft" | "approved";
  version: string;
  evidence: string[];
  sections: ContentSection[];
  nextAction: {
    action: string;
    target: string;
    requiresApproval: true;
  };
}

export interface CustomerZeroSnapshot {
  updatedAt: string;
  summary: {
    priorities: number;
    approvals: number;
    activeDomains: number;
    continuitySignals: number;
  };
  priorityWork: PriorityWork[];
  approvals: Approval[];
  sources: ConnectedSource[];
  content: ContentItem[];
  twin: {
    headline: string;
    summary: string;
    recommendedAction: string;
    evidence: string[];
  };
}

export interface WorkbenchState {
  view: WorkbenchView;
  domain: Domain;
  selectedContentId: string;
  selectedApprovalId: string | null;
  twinOpen: boolean;
}

export type WorkbenchAction =
  | { type: "set-view"; view: WorkbenchView }
  | { type: "set-domain"; domain: Domain }
  | { type: "select-content"; contentId: string }
  | { type: "select-approval"; approvalId: string }
  | { type: "close-approval" }
  | { type: "toggle-twin" };
