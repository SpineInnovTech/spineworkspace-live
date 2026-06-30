import { SalesDomain, CSDomain, FinanceDomain } from "@integratewise/types"

/**
 * Operational Domain Context
 * 
 * Provides the active operational domain for the current session/workspace.
 * Each domain is a functional lens with specific connectors, capabilities, and merge fields.
 */

export type OperationalDomainType = "sales" | "cs" | "finance"

export interface OperationalDomainContext {
  domain: OperationalDomainType
  connectors: string[]
  capabilities: string[]
  mergeFields: string[]
  businessObjects: string[]
}

const DOMAINS: Record<OperationalDomainType, OperationalDomainContext> = {
  sales: {
    domain: "sales",
    connectors: ["freshsales", "apollo", "gmail", "zoom", "razorpay"],
    capabilities: [
      "qualify-lead",
      "prepare-meeting-brief",
      "advance-deal",
      "forecast-revenue",
      "detect-stalled-deal",
    ],
    mergeFields: [
      "lead_score",
      "fit_score",
      "engagement_score",
      "last_activity_date",
      "email_thread_count",
      "value",
      "stage",
      "probability",
      "days_in_stage",
      "stalled_flag",
    ],
    businessObjects: ["lead", "opportunity", "account", "contact"],
  },
  cs: {
    domain: "cs",
    connectors: ["freshsales", "razorpay", "zoom", "gmail"],
    capabilities: ["monitor-health", "detect-expansion"],
    mergeFields: [
      "health_score",
      "usage_trend",
      "feature_adoption",
      "support_sentiment",
      "payment_status",
      "mrr",
      "subscription_id",
      "renewal_date",
      "expansion_opportunity",
    ],
    businessObjects: ["account", "opportunity"],
  },
  finance: {
    domain: "finance",
    connectors: ["razorpay", "freshsales"],
    capabilities: ["prioritize-collections", "forecast-cash-flow"],
    mergeFields: [
      "payment_status",
      "invoice_id",
      "days_overdue",
      "payment_history",
      "account_health",
      "churn_risk",
    ],
    businessObjects: ["account", "opportunity"],
  },
}

export function getOperationalDomain(domain: OperationalDomainType): OperationalDomainContext {
  return DOMAINS[domain]
}

export function getAllDomains(): OperationalDomainContext[] {
  return Object.values(DOMAINS)
}
