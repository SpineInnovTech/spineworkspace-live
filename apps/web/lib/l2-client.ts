export interface L2ViewContext {
  userId: string;
  domain: string;
  viewId: string;
}

export interface L2EntityRef {
  id: string;
  name: string;
  type: string;
}

export interface L2Insight {
  id: string;
  title: string;
  description?: string;
  summary?: string;
  confidence?: number;
  severity?: string;
  createdAt?: string;
  [key: string]: unknown;
}

export interface L2Recommendation {
  id: string;
  title: string;
  description: string;
  entity?: L2EntityRef;
  createdAt: string;
  evidenceSummary?: string;
  suggestedAction?: string;
  [key: string]: unknown;
}

export interface L2Decision {
  id: string;
  title: string;
  description?: string;
  status: "approved" | "rejected";
  decidedAt?: string;
  decidedBy?: string;
  reason?: string;
  [key: string]: unknown;
}
