import Link from "next/link";
import { domainRouteManifest } from "@/components/l1/domain-route-manifest";
import { getDomainLogo } from "@/lib/host-logos";

/**
 * Domain landing content — public-facing domain description.
 * Renders capabilities, KPIs, and CTA. No operational data.
 */

const domainMeta: Record<
  string,
  {
    label: string;
    tagline: string;
    description: string;
    color: string;
    icon: string;
    capabilities: string[];
    kpis: string[];
  }
> = {
  "account-success": {
    label: "Customer Success",
    tagline: "Customer health, renewals, and expansion — unified.",
    description:
      "Monitor account health scores, track renewal timelines, manage stakeholder relationships, and drive expansion revenue. Powered by real-time signals from your CRM, support, and engagement data.",
    color: "#10B981",
    icon: "🎯",
    capabilities: [
      "Account 360 view with health scoring",
      "Renewal pipeline with risk signals",
      "Stakeholder mapping and engagement tracking",
      "Expansion opportunity detection",
      "CSM calendar and task management",
    ],
    kpis: ["Net Revenue Retention", "Gross Retention", "Time to Value", "Health Score Trend"],
  },
  salesops: {
    label: "Sales",
    tagline: "Pipeline, deals, and revenue — from prospect to close.",
    description:
      "Full sales workspace with pipeline management, deal tracking, forecasting, and account-based selling. Connects to your CRM through governed capabilities.",
    color: "#EC4899",
    icon: "📈",
    capabilities: [
      "Pipeline kanban with stage management",
      "Deal tracking with weighted forecasting",
      "Account and contact intelligence",
      "Sequence automation and cadences",
      "Sales playbooks and battle cards",
    ],
    kpis: ["Pipeline Value", "Win Rate", "Average Deal Size", "Sales Cycle Length"],
  },
  marketing: {
    label: "Marketing",
    tagline: "Campaigns, content, and attribution — from awareness to pipeline.",
    description:
      "Plan, execute, and measure marketing campaigns across channels. Content library, attribution modeling, and lead scoring connected to your marketing stack.",
    color: "var(--iw-warning)",
    icon: "📣",
    capabilities: [
      "Campaign planning and execution",
      "Content library with performance tracking",
      "Multi-touch attribution modeling",
      "Lead scoring and routing",
      "Social, email, and website management",
    ],
    kpis: ["Marketing Qualified Leads", "Campaign ROI", "Content Engagement", "Pipeline Attribution"],
  },
  finance: {
    label: "Finance",
    tagline: "Revenue, expenses, and financial operations — governed.",
    description:
      "Track revenue, manage expenses, process invoices, and maintain financial health. Real-time visibility into cash flow, budgets, and forecasts.",
    color: "var(--iw-warning)",
    icon: "💰",
    capabilities: [
      "Revenue tracking and recognition",
      "Expense management and approvals",
      "Invoice processing and collections",
      "Budget planning and variance analysis",
      "Financial forecasting and reporting",
    ],
    kpis: ["Monthly Recurring Revenue", "Burn Rate", "Cash Runway", "Invoice Cycle Time"],
  },
  "product-engineering": {
    label: "Product Engineering",
    tagline: "Roadmap, sprints, and releases — from idea to production.",
    description:
      "Manage the product lifecycle from feature requests through development, testing, and release. Connected to your code repositories and CI/CD pipelines.",
    color: "var(--iw-info)",
    icon: "🛠️",
    capabilities: [
      "Product roadmap with prioritization",
      "Sprint planning and execution",
      "Feature tracking with user feedback",
      "Bug triage and incident management",
      "Release planning and deployment tracking",
    ],
    kpis: ["Sprint Velocity", "Release Frequency", "Bug Resolution Time", "Feature Adoption"],
  },
  revops: {
    label: "Revenue Operations",
    tagline: "Pipeline, forecast, and revenue analytics — aligned.",
    description:
      "Align sales, marketing, and customer success around revenue targets. Pipeline analytics, forecasting, quota management, and cohort analysis.",
    color: "#06B6D4",
    icon: "📊",
    capabilities: [
      "Pipeline analytics and stage conversion",
      "Revenue forecasting with confidence intervals",
      "Quota management and attainment tracking",
      "Cohort analysis and retention curves",
      "Territory and capacity planning",
    ],
    kpis: ["Forecast Accuracy", "Pipeline Coverage", "Quota Attainment", "Revenue per Rep"],
  },
  bizops: {
    label: "Business Operations",
    tagline: "Company-wide operational intelligence — from CEO to IC.",
    description:
      "Executive dashboards, cross-functional metrics, strategic initiatives, and operational governance. The command center for running the business.",
    color: "#6366F1",
    icon: "🏢",
    capabilities: [
      "Executive cockpit with company KPIs",
      "Strategic initiative tracking",
      "Cross-functional governance",
      "Data source and integration management",
      "Business intelligence and analytics",
    ],
    kpis: ["ARR", "NRR", "Operating Margin", "Strategic Initiative Progress"],
  },
  service: {
    label: "Service",
    tagline: "Tickets, satisfaction, and service delivery — measured.",
    description:
      "Manage support tickets, track customer satisfaction, enforce SLAs, and maintain service quality. Connected to your support and communication tools.",
    color: "var(--iw-success)",
    icon: "🎫",
    capabilities: [
      "Ticket management with SLA tracking",
      "Customer satisfaction monitoring",
      "Knowledge base management",
      "Session and interaction tracking",
      "Service analytics and reporting",
    ],
    kpis: ["First Response Time", "CSAT Score", "SLA Compliance", "Resolution Rate"],
  },
  "it-admin": {
    label: "IT Administration",
    tagline: "Systems, security, and infrastructure — governed.",
    description:
      "Manage IT infrastructure, track incidents, monitor security posture, and maintain compliance. Visibility into systems, devices, and software licenses.",
    color: "var(--iw-danger)",
    icon: "🔧",
    capabilities: [
      "System health monitoring",
      "Incident and vulnerability tracking",
      "Certificate and license management",
      "Security and compliance dashboards",
      "Device and inventory management",
    ],
    kpis: ["System Uptime", "Incident Resolution Time", "Vulnerability Count", "Compliance Score"],
  },
  procurement: {
    label: "Procurement",
    tagline: "Vendors, contracts, and spend — optimized.",
    description:
      "Manage vendor relationships, track contracts, control spend, and identify savings opportunities. End-to-end procurement lifecycle management.",
    color: "#14B8A6",
    icon: "📦",
    capabilities: [
      "Vendor management and scoring",
      "Contract lifecycle management",
      "Spend analysis and categorization",
      "Purchase order tracking",
      "Savings opportunity identification",
    ],
    kpis: ["Total Spend", "Vendor Score", "Contract Compliance", "Savings Realized"],
  },
  leads: {
    label: "Leads",
    tagline: "Lead management and qualification — from capture to conversion.",
    description:
      "Capture, qualify, and convert leads through your sales pipeline. Lead scoring, routing, and nurturing connected to your marketing and sales tools.",
    color: "#F97316",
    icon: "🔥",
    capabilities: [
      "Lead capture and enrichment",
      "Lead scoring and qualification",
      "Routing and assignment rules",
      "Nurture sequences and follow-up",
      "Conversion analytics and reporting",
    ],
    kpis: ["Lead Volume", "Qualification Rate", "Conversion Rate", "Time to First Contact"],
  },
  personal: {
    label: "Personal Workspace",
    tagline: "Your individual productivity hub — focused.",
    description:
      "Personal knowledge management, task tracking, brainstorming, and daily planning. Your private workspace within the governed platform.",
    color: "#8B5CF6",
    icon: "🧠",
    capabilities: [
      "Daily focus and task management",
      "Knowledge base and bookmarks",
      "Brainstorming and ideation",
      "Personal insights and analytics",
      "Profile and preference management",
    ],
    kpis: ["Tasks Completed", "Focus Time", "Knowledge Items", "Streak Days"],
  },
  "student-teacher": {
    label: "Education",
    tagline: "Students, courses, and learning outcomes — tracked.",
    description:
      "Manage students, courses, assignments, and gradebooks. Track learning outcomes and at-risk students across your educational programs.",
    color: "var(--iw-warning)",
    icon: "🎓",
    capabilities: [
      "Student roster management",
      "Course and curriculum tracking",
      "Assignment creation and grading",
      "Gradebook and progress tracking",
      "At-risk student identification",
    ],
    kpis: ["Enrollment Rate", "Completion Rate", "Average Grade", "At-Risk Students"],
  },
};

interface DomainLandingContentProps {
  domainId: string;
  publicName: string;
}

export function DomainLandingContent({ domainId, publicName }: DomainLandingContentProps) {
  const meta = domainMeta[domainId];
  if (!meta) return null;

  const viewCount = domainRouteManifest[domainId]?.length ?? 0;
  const domainLogo = getDomainLogo(domainId);

  // Preserve entry_domain for post-auth routing
  const loginHref = `/login?entry_domain=${encodeURIComponent(publicName)}`;

  return (
    <div className="min-h-screen bg-background">
      {/* Hero */}
      <div
        className="relative overflow-hidden"
        style={{
          background: `linear-gradient(135deg, ${meta.color}15 0%, ${meta.color}05 100%)`,
        }}
      >
        <div className="max-w-5xl mx-auto px-6 py-20">
          <div className="flex items-center gap-4 mb-6">
            <span className="text-6xl">{meta.icon}</span>
            {domainLogo && (
              <img src={domainLogo.src} alt={domainLogo.alt} className="w-12 h-12 rounded-lg" />
            )}
          </div>
          <h1 className="text-4xl font-bold tracking-tight">{meta.label}</h1>
          <p className="text-xl text-muted-foreground mt-3 max-w-2xl">{meta.tagline}</p>
          <p className="text-muted-foreground mt-4 max-w-2xl leading-relaxed">{meta.description}</p>

          <div className="flex gap-3 mt-8">
            <Link
              href={loginHref}
              className="inline-flex items-center px-6 py-3 rounded-lg font-medium text-white transition"
              style={{ backgroundColor: meta.color }}
            >
              Sign in to access
            </Link>
            <Link
              href="/signup"
              className="inline-flex items-center px-6 py-3 rounded-lg font-medium border border-border bg-background hover:bg-muted transition"
            >
              Create account
            </Link>
          </div>
        </div>
      </div>

      {/* Capabilities */}
      <div className="max-w-5xl mx-auto px-6 py-16">
        <h2 className="text-2xl font-semibold mb-6">What you can do</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {meta.capabilities.map((cap) => (
            <div key={cap} className="flex items-start gap-3 p-4 rounded-lg border bg-card">
              <div className="w-2 h-2 rounded-full mt-2 flex-shrink-0" style={{ backgroundColor: meta.color }} />
              <span className="text-sm">{cap}</span>
            </div>
          ))}
        </div>
      </div>

      {/* KPIs */}
      <div className="max-w-5xl mx-auto px-6 pb-16">
        <h2 className="text-2xl font-semibold mb-6">Key metrics</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {meta.kpis.map((kpi) => (
            <div key={kpi} className="p-4 rounded-lg border bg-card text-center">
              <div className="text-2xl font-bold" style={{ color: meta.color }}>
                —
              </div>
              <div className="text-xs text-muted-foreground mt-1">{kpi}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Views available */}
      <div className="max-w-5xl mx-auto px-6 pb-16">
        <h2 className="text-2xl font-semibold mb-6">
          {viewCount} operational views available after sign-in
        </h2>
        <div className="flex flex-wrap gap-2">
          {domainRouteManifest[domainId]?.map((v) => (
            <span
              key={v}
              className="text-xs px-3 py-1.5 rounded-full border bg-muted text-muted-foreground"
            >
              {v}
            </span>
          ))}
        </div>
      </div>

      {/* Footer CTA */}
      <div className="border-t bg-muted/30">
        <div className="max-w-5xl mx-auto px-6 py-12 text-center">
          <p className="text-muted-foreground mb-4">
            Ready to work in {meta.label}?
          </p>
          <Link
            href={loginHref}
            className="inline-flex items-center px-6 py-3 rounded-lg font-medium text-white transition"
            style={{ backgroundColor: meta.color }}
          >
            Sign in to get started
          </Link>
        </div>
      </div>
    </div>
  );
}