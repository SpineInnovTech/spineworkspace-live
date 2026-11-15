export interface Account {
  id: string;
  name: string;
  arr?: number;
  healthScore?: number;
  status?: string;
  renewalDate?: string;
  csm?: string;
  tier?: string;
  industry?: string;
  renewalConfidence?: string | number;
}

export interface Contact {
  id: string;
  name: string;
  email?: string;
  role?: string;
  accountId?: string;
  title?: string;
  primary?: boolean;
}

export interface Insight {
  id: string;
  title: string;
  summary?: string;
  description?: string;
  score?: number;
  category?: string;
  type?: string;
  confidence?: number;
  sources?: string[];
  suggestedAction?: any;
  createdAt?: string;
}

export interface Renewal {
  id: string;
  accountId: string;
  accountName?: string;
  arr: number;
  renewalDate: string;
  daysUntilRenewal?: number;
  status: string;
  probability?: number;
  confidence?: number;
  assignedCSM?: string;
  lastInteraction?: string;
  expansionPotential?: number;
  healthScore?: number;
}

export interface Risk {
  id: string;
  accountId: string;
  accountName?: string;
  name?: string;
  description?: string;
  owner?: string;
  detectedAt?: string;
  severity: "low" | "medium" | "high" | "critical" | string;
  reason: string;
  mitigationPlan?: string;
  status: string;
  likelihood?: "low" | "medium" | "high" | string;
  impact?: "low" | "medium" | "high" | string;
}

export interface Task {
  id: string;
  title: string;
  dueDate?: string;
  status?: string;
  priority?: string;
  assignedTo?: string;
  accountId?: string;
  accountName?: string;
  category?: string;
}
