export interface L2Insight {
  id: string;
  title: string;
  description: string;
  confidence?: number;
  type?: string;
  severity?: "low" | "medium" | "high" | "critical" | string;
  whyItMatters?: string;
  createdAt?: string;
  action?: any;
  entity?: {
    id: string;
    name: string;
    type: string;
  };
  suggestedAction?: {
    label: string;
    handler?: () => void;
    action?: any;
  };
}

export interface L2Recommendation {
  id: string;
  title: string;
  description: string;
  confidence?: number;
  priority?: "low" | "medium" | "high" | "urgent";
  urgency?: "low" | "medium" | "high" | "urgent" | string;
  createdAt?: string;
  evidenceSummary?: string;
  entity?: {
    id: string;
    name: string;
    type: string;
  };
  suggestedAction?: {
    label: string;
    type?: string;
    handler?: () => void;
  };
  actions?: Array<{
    id: string;
    label: string;
    type: string;
  }>;
}

export interface L2Decision {
  id: string;
  title: string;
  description: string;
  status: "pending" | "approved" | "rejected";
  createdAt: string;
}

export interface L2Context {
  userId?: string;
  domain?: string;
  viewId?: string;
  tenantId?: string;
}
