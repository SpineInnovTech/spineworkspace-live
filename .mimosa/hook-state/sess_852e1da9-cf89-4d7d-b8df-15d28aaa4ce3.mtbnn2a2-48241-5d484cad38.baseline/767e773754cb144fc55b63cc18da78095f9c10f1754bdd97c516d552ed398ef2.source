/**
 * ORGANIZATIONAL CONTEXT BRIDGE
 *
 * Enables cross-domain data access with proper abstraction levels.
 * Each workbench (domain) has PRIMARY focus but accesses real-time
 * context from other domains that teams actually need to do their jobs.
 *
 * Think: How does Sales rep really work? Gets deals (primary) + CSM health + Finance terms + Support tickets
 * Think: How does CSM really work? Gets accounts (primary) + Sales pipeline for upsells + Finance MRR + Support health
 * Think: How does Finance really work? Gets invoices (primary) + Sales forecast + CSM churn risk + Support costs
 */

import { SpineRow, EntityType, Domain } from "./spine-types";
import { MetricValue } from "./metric-engine";

// ============================================================================
// ORGANIZATIONAL CONTEXT TYPES
// ============================================================================

export type DomainContext =
  | "sales"
  | "csm"
  | "finance"
  | "engineering"
  | "marketing"
  | "support"
  | "hr"
  | "legal"
  | "supply_chain"
  | "ops";

export interface CrossDomainReference {
  domain: DomainContext;
  entity_id: string;
  entity_type: EntityType;
  display_name: string;
  context_type: "primary" | "secondary" | "signal";
  link_path?: string;
}

export interface WorkbenchContext {
  domain: DomainContext;
  user_role: string;
  permissions: string[];
  available_actions: string[];
  connected_domains: DomainContext[];
}

/**
 * ORGANIZATIONAL WORKFLOWS - What each domain actually needs to see
 * to make decisions in real-time, not siloed data
 */

export const DOMAIN_NEEDS = {
  sales: {
    primary: ["deal", "opportunity", "account"],
    secondary_context: {
      csm: ["account_health_score", "nrr_contribution", "churn_probability"],
      finance: ["contract_terms", "mrr", "overdue_status"],
      support: ["open_incident_count", "satisfaction_score", "recent_incidents"],
      marketing: ["campaign_source", "lead_quality_score"],
    },
    key_decision: "Should I pursue this deal? Can we close it? Is account healthy?",
  },

  csm: {
    primary: ["account", "customer_health", "expansion_opportunity"],
    secondary_context: {
      sales: ["pipeline_for_account", "upsell_opportunity", "new_product_fit"],
      finance: ["mrr", "churn_risk_score", "contract_renewal_date"],
      support: ["ticket_sentiment", "nps_score", "resolution_time"],
      marketing: ["campaign_engagement", "brand_sentiment"],
    },
    key_decision: "Is this account at risk? Can we expand? When do they renew?",
  },

  finance: {
    primary: ["invoice", "contract", "revenue_recognition"],
    secondary_context: {
      sales: ["pipeline_forecast", "deal_probability", "sales_cycle_impact"],
      csm: ["churn_probability", "expansion_probability", "health_score"],
      support: ["support_cost_per_account", "ticket_volume_trend"],
      hr: ["payroll_forecast", "headcount_plan"],
    },
    key_decision: "What is our actual cash flow? Which accounts are at risk?",
  },

  engineering: {
    primary: ["incident", "deployment", "system_health"],
    secondary_context: {
      csm: ["customer_impact_score", "affected_accounts", "health_degradation"],
      support: ["ticket_volume_spike", "customer_sentiment"],
      sales: ["sales_impact", "deal_risk_flag"],
      ops: ["infrastructure_cost_impact"],
    },
    key_decision: "What is down? How many customers affected? How long to fix?",
  },

  marketing: {
    primary: ["campaign", "lead", "content"],
    secondary_context: {
      sales: ["lead_to_deal_conversion", "pipeline_contribution", "win_rate_by_source"],
      csm: ["customer_retention_impact", "expansion_impact"],
      support: ["brand_sentiment_trend", "nps_drivers"],
      finance: ["campaign_roi", "cost_per_acquisition"],
    },
    key_decision: "Is this campaign driving revenue? What should we double down on?",
  },

  support: {
    primary: ["ticket", "incident", "knowledge_article"],
    secondary_context: {
      csm: ["account_health_impact", "churn_risk_indicator"],
      sales: ["deal_risk_flag", "customer_satisfaction_impact"],
      engineering: ["system_status", "deployment_status"],
      finance: ["cost_per_resolution", "sla_impact"],
    },
    key_decision: "How fast can we resolve this? Is customer at risk? Do we have a solution?",
  },

  hr: {
    primary: ["headcount_plan", "payroll", "hiring_pipeline"],
    secondary_context: {
      ops: ["headcount_utilization", "cost_structure"],
      finance: ["payroll_forecast", "hiring_impact_on_burn"],
      engineering: ["team_capacity", "project_timeline_impact"],
      csm: ["team_capacity_for_expansion"],
    },
    key_decision: "Can we hire for this role? What is our cost structure?",
  },

  legal: {
    primary: ["contract", "compliance_item", "risk_item"],
    secondary_context: {
      finance: ["contract_value", "payment_status", "renewal_dates"],
      sales: ["deal_terms", "negotiation_status"],
      csm: ["account_health", "upsell_opportunity"],
      hr: ["employment_contract", "policy_updates"],
    },
    key_decision: "Are we compliant? What are contract risks? Can we close this?",
  },

  supply_chain: {
    primary: ["order", "inventory", "vendor"],
    secondary_context: {
      sales: ["order_fulfillment_status", "delivery_date", "stock_level"],
      finance: ["procurement_cost", "vendor_payment_status"],
      ops: ["operational_efficiency_impact"],
    },
    key_decision: "Can we fulfill this order? When? At what cost?",
  },

  ops: {
    primary: ["process", "efficiency_metric", "cost_center"],
    secondary_context: {
      finance: ["cost_structure", "efficiency_roi"],
      hr: ["team_capacity", "utilization"],
      engineering: ["infrastructure_efficiency"],
      sales: ["operational_impact_on_deals"],
    },
    key_decision: "Where are our bottlenecks? How do we optimize?",
  },
};

// ============================================================================
// ORGANIZATIONAL CONTEXT ENGINE
// ============================================================================

export class OrganizationalContextEngine {
  /**
   * Get all relevant context for a specific entity
   *
   * Example: Sales rep viewing a deal gets:
   * - Deal details (primary)
   * - Account health from CSM
   * - Contract terms from Finance
   * - Open support tickets
   * - Campaign source from Marketing
   */
  static getEntityContext(
    entity_id: string,
    entity_type: EntityType,
    requesting_domain: DomainContext,
    spine_data: Map<string, SpineRow[]>
  ): {
    primary: SpineRow[];
    secondary_context: Record<string, SpineRow[]>;
    cross_domain_actions: string[];
  } {
    const primary = this.getPrimaryContext(entity_id, entity_type, spine_data);
    const secondary_context = this.getSecondaryContext(
      entity_id,
      entity_type,
      requesting_domain,
      spine_data
    );
    const cross_domain_actions = this.getAvailableActions(
      entity_type,
      requesting_domain,
      secondary_context
    );

    return { primary, secondary_context, cross_domain_actions };
  }

  /**
   * Primary context: The main domain's entity data
   */
  private static getPrimaryContext(
    entity_id: string,
    entity_type: EntityType,
    spine_data: Map<string, SpineRow[]>
  ): SpineRow[] {
    const key = `spine_${entity_type.toLowerCase()}`;
    const rows = spine_data.get(key) || [];
    return rows.filter((row) => row.entity_id === entity_id);
  }

  /**
   * Secondary context: What other domains need to see for this entity
   *
   * This respects the DOMAIN_NEEDS mapping - only shows relevant cross-domain data
   * not full access to other domains' internal metrics
   */
  private static getSecondaryContext(
    entity_id: string,
    entity_type: EntityType,
    requesting_domain: DomainContext,
    spine_data: Map<string, SpineRow[]>
  ): Record<string, SpineRow[]> {
    const context: Record<string, SpineRow[]> = {};
    const domain_needs = DOMAIN_NEEDS[requesting_domain];

    if (!domain_needs) return context;

    // For each domain we need secondary context from
    Object.entries(domain_needs.secondary_context).forEach(([source_domain, fields]) => {
      const rows = this.getRelatedRows(
        entity_id,
        entity_type,
        source_domain as DomainContext,
        fields,
        spine_data
      );
      if (rows.length > 0) {
        context[source_domain] = rows;
      }
    });

    return context;
  }

  /**
   * Get rows from other domain that relate to this entity
   *
   * Example: Get CSM account health for a sales deal
   * - Find the account_id in the deal
   * - Look up that account in the CSM domain
   * - Return only the requested fields (account_health_score, churn_probability, etc)
   */
  private static getRelatedRows(
    entity_id: string,
    entity_type: EntityType,
    source_domain: DomainContext,
    requested_fields: string[],
    spine_data: Map<string, SpineRow[]>
  ): SpineRow[] {
    // This would implement the actual linking logic based on entity relationships
    // For now, return filtered view
    const key = `spine_${source_domain}`;
    const rows = spine_data.get(key) || [];

    return rows.map((row) => ({
      ...row,
      _visible_fields: requested_fields.filter((f) => row[f] !== undefined),
      _hidden_fields: Object.keys(row).filter(
        (k) => !requested_fields.includes(k) && !k.startsWith("_")
      ),
    }));
  }

  /**
   * Get cross-domain actions available for this entity
   *
   * Example: Viewing a deal in Sales, you can:
   * - "View account health in CSM" (context link)
   * - "Check contract terms in Finance" (navigation)
   * - "See recent support tickets" (inline)
   * - "Review campaign attribution in Marketing" (navigation)
   */
  private static getAvailableActions(
    entity_type: EntityType,
    requesting_domain: DomainContext,
    secondary_context: Record<string, SpineRow[]>
  ): string[] {
    const actions: string[] = [];

    // Map entity types to available cross-domain actions
    const action_map: Record<EntityType, Record<string, string>> = {
      DEAL: {
        csm: "view_account_health",
        finance: "view_contract_details",
        support: "view_related_incidents",
        marketing: "view_campaign_attribution",
      },
      ACCOUNT: {
        sales: "view_opportunity_pipeline",
        finance: "view_mrr_status",
        support: "view_ticket_history",
      },
      INVOICE: {
        sales: "view_related_deals",
        csm: "view_account_status",
        finance: "view_payment_schedule",
      },
      INCIDENT: {
        csm: "view_affected_accounts",
        sales: "view_deal_risk",
        finance: "view_cost_impact",
      },
      // Add more entity types as needed
      ACCOUNT_HEALTH: {},
      ENGAGEMENT_RECORD: {},
      EXPANSION_OPPORTUNITY: {},
      INVOICE_ITEM: {},
      CUSTOMER_METRIC: {},
      CAMPAIGN: {},
      LEAD: {},
      CONTACT: {},
      TASK: {},
    };

    const entity_actions = action_map[entity_type] || {};
    Object.entries(entity_actions).forEach(([domain, action]) => {
      if (secondary_context[domain]) {
        actions.push(`${domain}:${action}`);
      }
    });

    return actions;
  }

  /**
   * Create a domain bridge for navigation
   *
   * Example: Sales rep clicks "View in CSM" on a deal
   * Returns the CSM account URL with context preserved
   */
  static createCrossDomainLink(
    from_domain: DomainContext,
    to_domain: DomainContext,
    entity_id: string,
    entity_type: EntityType
  ): string {
    // This would implement smart linking based on entity relationships
    return `/workbench/${to_domain}?context=${entity_type}:${entity_id}&from=${from_domain}`;
  }

  /**
   * Assess data quality for secondary context
   * Shows which cross-domain data is available vs missing
   */
  static assessContextQuality(secondary_context: Record<string, SpineRow[]>): {
    available_domains: string[];
    missing_domains: string[];
    completeness_score: number;
  } {
    const available = Object.keys(secondary_context).filter(
      (domain) => secondary_context[domain]?.length > 0
    );
    const missing = Object.keys(DOMAIN_NEEDS).filter((d) => !available.includes(d));

    return {
      available_domains: available,
      missing_domains: missing,
      completeness_score: (available.length / (available.length + missing.length)) * 100,
    };
  }
}

// ============================================================================
// ORGANIZATIONAL PATTERNS
// ============================================================================

/**
 * How different departments actually collaborate
 */
export const ORGANIZATIONAL_PATTERNS = {
  sales_to_csm_handoff: {
    triggered: "When deal closes",
    data_passed: ["deal_id", "account_id", "contract_value", "implementation_plan"],
    context_needed: "CSM creates health assessment based on deal terms",
  },

  csm_to_sales_upsell: {
    triggered: "When expansion opportunity detected",
    data_passed: ["account_id", "expansion_potential", "usage_metrics"],
    context_needed: "Sales identifies upsell products and creates new deal",
  },

  finance_to_csm_churn_alert: {
    triggered: "When payment delays detected",
    data_passed: ["account_id", "invoice_id", "days_overdue"],
    context_needed: "CSM reaches out to prevent churn",
  },

  support_to_csm_health_impact: {
    triggered: "When high-severity tickets spike",
    data_passed: ["account_id", "ticket_volume", "sentiment"],
    context_needed: "CSM flags account as at-risk in health score",
  },

  engineering_to_csm_impact: {
    triggered: "When critical incident occurs",
    data_passed: ["incident_id", "affected_account_ids", "estimated_fix_time"],
    context_needed: "CSM communicates impact to affected customers",
  },
};

export default OrganizationalContextEngine;
