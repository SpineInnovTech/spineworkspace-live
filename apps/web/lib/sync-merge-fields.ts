import { applyMergeFields } from "@integratewise/types"
import { OpportunityBusinessObject, MERGE_FIELD_REGISTRY } from "@integratewise/types"

/**
 * Apply merge fields to connector records during sync
 * 
 * Transforms raw connector data (e.g., Freshsales deal) into unified business object
 * by collapsing raw fields into canonical merge fields.
 */

export async function applyMergeFieldsToRecord(
  record: Record<string, any>,
  connectorName: string,
  entityType: string
): Promise<Record<string, any>> {
  try {
    // Get the merge field definitions for this entity type
    const mergeFields = MERGE_FIELD_REGISTRY[entityType] || []

    // Apply merge fields to collapse connector-specific fields into canonical fields
    const { data: hydratedRecord } = applyMergeFields(
      entityType,
      connectorName,
      record,
      mergeFields
    )

    console.log("[v0] Applied merge fields:", {
      entityType,
      connectorName,
      raw_keys: Object.keys(record).length,
      hydrated_keys: Object.keys(hydratedRecord).length,
    })

    return hydratedRecord
  } catch (error) {
    console.error("[v0] Error applying merge fields:", error)
    return record
  }
}

/**
 * Sync Freshsales deals as Opportunities
 * 
 * Freshsales deals are the primary CRM record that gets enriched with
 * Apollo (prospecting), Gmail (engagement), Zoom (meetings), Razorpay (payments).
 */
export async function syncFreshsalesDealAsOpportunity(deal: Record<string, any>): Promise<Record<string, any>> {
  // Map Freshsales deal fields to Opportunity canonical fields
  const mappedDeal = {
    // Identity
    freshsales_id: deal.id,
    external_id: `freshsales_deal_${deal.id}`,
    
    // CRM Core
    stage: deal.stage,
    value: deal.amount, // Freshsales stores as 'amount'
    probability: deal.probability || 50,
    owner: deal.owner_id,
    
    // Deal info
    name: deal.name,
    currency: deal.currency || "USD",
    close_date: deal.close_date,
    days_in_stage: deal.days_in_stage || 0,
    
    // Metadata
    created_at: deal.created_at,
    updated_at: deal.updated_at,
    
    // Raw fields for merge processing
    ...deal,
  }

  // Apply merge fields
  return applyMergeFieldsToRecord(mappedDeal, "freshsales", "opportunity")
}

/**
 * Sync Apollo lead as Lead entity
 * 
 * Apollo prospects are prospecting signals that enrich qualification.
 */
export async function syncApolloLeadAsLead(apolloLead: Record<string, any>): Promise<Record<string, any>> {
  const mappedLead = {
    // Identity
    apollo_id: apolloLead.id,
    external_id: `apollo_lead_${apolloLead.id}`,
    
    // Apollo fields
    fit_score: apolloLead.fit_score || 0,
    engagement_score: apolloLead.email_opened_count ? Math.min(apolloLead.email_opened_count * 10, 100) : 0,
    seniority: apolloLead.seniority || "unknown",
    
    // Contact info
    email: apolloLead.email,
    first_name: apolloLead.first_name,
    last_name: apolloLead.last_name,
    phone: apolloLead.phone,
    title: apolloLead.title,
    company: apolloLead.company_name,
    linkedin_url: apolloLead.linkedin_url,
    
    // Company signals
    company_size: apolloLead.company_size,
    industry: apolloLead.industry,
    website: apolloLead.website,
    
    // Engagement
    email_opened_count: apolloLead.email_opened_count || 0,
    email_clicked_count: apolloLead.email_clicked_count || 0,
    reply_count: apolloLead.reply_count || 0,
    
    // Metadata
    created_at: apolloLead.created_at,
    updated_at: apolloLead.updated_at,
    
    // Raw for merge
    ...apolloLead,
  }

  return applyMergeFieldsToRecord(mappedLead, "apollo", "lead")
}

/**
 * Enrich a record with data from other connectors
 * 
 * When a lead/opportunity exists, sync can merge in signals from multiple sources.
 */
export async function enrichRecordWithConnectorData(
  record: Record<string, any>,
  connectorData: Record<string, any>,
  connectorName: string,
  entityType: string
): Promise<Record<string, any>> {
  // Merge connector signals into existing record
  const enriched = {
    ...record,
    ...connectorData,
  }

  // Re-apply merge fields to the enriched record
  return applyMergeFieldsToRecord(enriched, connectorName, entityType)
}
