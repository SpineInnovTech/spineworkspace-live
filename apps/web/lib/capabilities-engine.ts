/**
 * Capabilities Engine
 * 
 * Executes capabilities based on business objects and merge fields.
 * Capabilities are domain-specific operations that consume unified data.
 */

export interface CapabilityInput {
  entityType: string
  entityId?: string
  data: Record<string, any>
  domain: string
  capability: string
}

export interface CapabilityResult {
  capability: string
  success: boolean
  output?: Record<string, any>
  error?: string
}

/**
 * Qualify Lead Capability (Sales Domain)
 * 
 * Scores a lead based on ICP fit, engagement, and company signals.
 * Inputs: fit_score, engagement_score, seniority, company_size, industry
 * Output: qualification_score (0-100), action (call, email, skip)
 */
export async function qualifyLead(input: CapabilityInput): Promise<CapabilityResult> {
  try {
    const { data } = input

    // Extract merge fields
    const fitScore = data.fit_score ?? 0
    const engagementScore = data.engagement_score ?? 0
    const seniority = data.seniority ?? "unknown"
    const companySize = data.company_size ?? "unknown"
    const industry = data.industry ?? "unknown"
    const leadScore = data.lead_score ?? 0

    // ICP weights
    const weights = {
      fit_score: 0.3,
      engagement_score: 0.25,
      seniority: 0.2,
      company_size: 0.15,
      lead_score: 0.1,
    }

    // Seniority score (C-level or VP = higher)
    const seniorityScore =
      seniority.toLowerCase().includes("ceo") || seniority.toLowerCase().includes("cfo")
        ? 0.9
        : seniority.toLowerCase().includes("vp") || seniority.toLowerCase().includes("director")
          ? 0.75
          : seniority.toLowerCase().includes("manager")
            ? 0.5
            : 0.3

    // Company size score (1000+ employees = better fit typically)
    const companySizeScore =
      companySize === "1000+" ? 0.9 : companySize === "501-1000" ? 0.75 : companySize === "101-500" ? 0.6 : 0.4

    // Normalize scores to 0-1
    const normalizedFit = Math.min(fitScore / 100, 1)
    const normalizedEngagement = Math.min(engagementScore / 100, 1)
    const normalizedLeadScore = Math.min(leadScore / 100, 1)

    // Calculate qualification score
    const qualificationScore =
      normalizedFit * weights.fit_score +
      normalizedEngagement * weights.engagement_score +
      seniorityScore * weights.seniority +
      companySizeScore * weights.company_size +
      normalizedLeadScore * weights.lead_score

    // Determine action based on score
    let action = "skip"
    if (qualificationScore >= 0.75) {
      action = "call"
    } else if (qualificationScore >= 0.5) {
      action = "email"
    }

    console.log("[v0] Qualify Lead capability:", {
      fitScore,
      engagementScore,
      qualificationScore,
      action,
    })

    return {
      capability: "qualify-lead",
      success: true,
      output: {
        qualification_score: Math.round(qualificationScore * 100),
        action,
        reasoning: {
          fit: Math.round(normalizedFit * 100),
          engagement: Math.round(normalizedEngagement * 100),
          seniority: Math.round(seniorityScore * 100),
          company_size: Math.round(companySizeScore * 100),
        },
      },
    }
  } catch (error) {
    return {
      capability: "qualify-lead",
      success: false,
      error: error instanceof Error ? error.message : "Unknown error",
    }
  }
}

/**
 * Execute a capability based on its name
 */
export async function executeCapability(input: CapabilityInput): Promise<CapabilityResult> {
  switch (input.capability) {
    case "qualify-lead":
      return qualifyLead(input)
    default:
      return {
        capability: input.capability,
        success: false,
        error: `Capability "${input.capability}" not implemented`,
      }
  }
}
