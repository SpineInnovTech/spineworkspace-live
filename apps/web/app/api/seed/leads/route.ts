import { type NextRequest, NextResponse } from "next/server"
import { createServerClient } from "@/lib/supabase/server"

/**
 * Seed test lead data that demonstrates the operational domain system.
 */

const TEST_LEADS = [
  {
    id: "lead_1",
    first_name: "Sarah",
    last_name: "Chen",
    email: "sarah@techcorp.com",
    phone: "+1-555-0101",
    company: "TechCorp Inc.",
    job_title: "VP of Engineering",
    linkedin_url: "https://linkedin.com/in/sarahchen",
    source: "apollo",
    status: "new",
    score: 85,
    fit_score: 90,
    engagement_score: 80,
    seniority: "VP",
    company_size: "1000+",
    industry: "Software",
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: "lead_2",
    first_name: "Michael",
    last_name: "Rodriguez",
    email: "michael@midcorp.io",
    phone: "+1-555-0102",
    company: "MidCorp Solutions",
    job_title: "Manager, Product",
    linkedin_url: "https://linkedin.com/in/michaelrod",
    source: "apollo",
    status: "new",
    score: 65,
    fit_score: 70,
    engagement_score: 60,
    seniority: "Manager",
    company_size: "101-500",
    industry: "SaaS",
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: "lead_3",
    first_name: "Jennifer",
    last_name: "Williams",
    email: "jen@startup.ai",
    phone: "+1-555-0103",
    company: "StartupAI",
    job_title: "Founder",
    linkedin_url: "https://linkedin.com/in/jenwilliams",
    source: "apollo",
    status: "new",
    score: 45,
    fit_score: 50,
    engagement_score: 40,
    seniority: "CEO",
    company_size: "11-50",
    industry: "AI/ML",
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: "lead_4",
    first_name: "David",
    last_name: "Thompson",
    email: "david@enterprise.com",
    phone: "+1-555-0104",
    company: "Enterprise Corp",
    job_title: "Director, IT",
    linkedin_url: "https://linkedin.com/in/davidthompson",
    source: "apollo",
    status: "new",
    score: 78,
    fit_score: 85,
    engagement_score: 70,
    seniority: "Director",
    company_size: "1000+",
    industry: "Finance",
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: "lead_5",
    first_name: "Amanda",
    last_name: "Garcia",
    email: "amanda@consulting.co",
    phone: "+1-555-0105",
    company: "Consulting Group",
    job_title: "Analyst",
    linkedin_url: "https://linkedin.com/in/amandag",
    source: "apollo",
    status: "new",
    score: 35,
    fit_score: 40,
    engagement_score: 30,
    seniority: "Analyst",
    company_size: "501-1000",
    industry: "Consulting",
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
]

export async function POST(request: NextRequest) {
  try {
    const supabase = await createServerClient()
    await supabase.from("leads").delete().neq("id", "")
    const { data, error } = await supabase.from("leads").insert(TEST_LEADS).select()
    if (error) throw error

    return NextResponse.json({
      success: true,
      leads_created: data?.length || 0,
      message: "Test leads seeded. Leads sorted by qualification score on the leads page.",
    })
  } catch (error) {
    console.error("[v0] Seed error:", error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Unknown error" },
      { status: 500 }
    )
  }
}

export async function GET() {
  return NextResponse.json({
    message: "POST to this endpoint to seed test leads",
    leads_count: TEST_LEADS.length,
  })
}
