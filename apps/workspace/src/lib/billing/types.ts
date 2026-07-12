export interface Invoice {
  id: string;
  amount: number;
  currency: string;
  status: "paid" | "pending" | "overdue";
  date: string;
  description: string;
}

export interface GetSubscriptionResponse {
  plan: { name: string; tier: string };
  status: string;
  currentPeriodStart: string;
  currentPeriodEnd: string;
  cancelAtPeriodEnd: boolean;
  invoices: Invoice[];
  usage: {
    seats: { used: number; limit: number };
    apiCalls: { used: number; limit: number };
    storage: { used: number; limit: number };
  };
}

export interface BillingConfig {
  plan: string;
  seats: number;
  features: string[];
}

export type BillingStatus = "active" | "trialing" | "past_due" | "canceled";
