import { chromium } from "@playwright/test";
import { execSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { getProjectionFixture } from "../tests/visual/fixtures/account-projections.ts";

const MARKETING_ROOT = process.env.MARKETING_ROOT || (process.env.HOME ? path.join(process.env.HOME, "Github/spinemarketing-workbench-screenshots") : "/tmp/workbench-screenshots");
const DEST_IMAGE_DIR = path.join(MARKETING_ROOT, "public/images/workbench");
const PROVENANCE_PATH = path.join(MARKETING_ROOT, "docs/WORKBENCH-SCREENSHOT-PROVENANCE.md");
const BASE_URL = process.env.BASE_URL || "http://localhost:3000";

const COMMON_ENTITIES = {
  account: [
    { id: "acc-1", name: "Acme Corporation", tier: "Enterprise", mrr: 14500, health_score: 92, owner: "Sarah Chen", status: "Active" },
    { id: "acc-2", name: "Stripe", tier: "Strategic", mrr: 28000, health_score: 88, owner: "Alex Rivera", status: "Active" },
    { id: "acc-3", name: "Figma", tier: "Enterprise", mrr: 19500, health_score: 74, owner: "Marcus Vance", status: "At-Risk" },
    { id: "acc-4", name: "Datadog", tier: "Strategic", mrr: 32000, health_score: 95, owner: "Sarah Chen", status: "Active" },
  ],
  contact: [
    { id: "cnt-1", name: "Elena Rostova", title: "VP Product", accountName: "Acme Corporation", leadScore: 94 },
    { id: "cnt-2", name: "David Kim", title: "Chief Architect", accountName: "Stripe", leadScore: 88 },
    { id: "cnt-3", name: "Rachel Adams", title: "Head of Operations", accountName: "Figma", leadScore: 72 },
  ],
  opportunity: [
    { id: "opp-1", name: "Enterprise Expansion", amount: 180000, stage: "Proposal", probability: 75, close_date: "2026-11-15", owner: "Sarah Chen" },
    { id: "opp-2", name: "Global Cloud Migration", amount: 350000, stage: "Negotiation", probability: 90, close_date: "2026-10-30", owner: "Alex Rivera" },
    { id: "opp-3", name: "AI Analytics License", amount: 95000, stage: "Discovery", probability: 40, close_date: "2026-12-01", owner: "Marcus Vance" },
  ],
  deals: [
    { id: "deal-1", name: "Acme Corp Enterprise Expansion", value: 180000, stage: "Proposal", owner: "Sarah Chen" },
    { id: "deal-2", name: "Stripe Global Cloud Infrastructure", value: 350000, stage: "Negotiation", owner: "Alex Rivera" },
  ],
  campaign: [
    { id: "camp-1", name: "Q4 Enterprise Executive Summit", status: "Active", budget: 45000, spend: 32000, leads: 340, conversions: 28 },
    { id: "camp-2", name: "Cloud Migration Decision Guide", status: "Active", budget: 20000, spend: 14500, leads: 512, conversions: 45 },
    { id: "camp-3", name: "Spine Twin Automation Webinar", status: "Scheduled", budget: 15000, spend: 4000, leads: 180, conversions: 12 },
  ],
  task: [
    { id: "task-1", title: "Review Board Governance Deck", priority: "High", status: "In Progress", due_date: "2026-10-15", owner: "Nirmal Prince" },
    { id: "task-2", title: "Approve SOC 2 Type II Evidence Package", priority: "Urgent", status: "Pending Approval", due_date: "2026-10-14", owner: "Compliance Team" },
    { id: "task-3", title: "Finalize Enterprise Pricing Tier update", priority: "Medium", status: "Completed", due_date: "2026-10-12", owner: "Sarah Chen" },
  ],
  workflow: [
    { id: "wf-1", name: "Contract Approval Chain", status: "Running", steps: 5, completed: 3, runtime: "4m 12s" },
    { id: "wf-2", name: "Customer Onboarding Auto-provisioning", status: "Running", steps: 8, completed: 7, runtime: "1m 45s" },
    { id: "wf-3", name: "Security Audit Telemetry Aggregation", status: "Completed", steps: 4, completed: 4, runtime: "12m 30s" },
  ],
  project: [
    { id: "proj-1", name: "SOC 2 Type II Certification", status: "Active", progress: 85, lead: "Security Lead" },
    { id: "proj-2", name: "Spine Fabric v2 Federation", status: "Active", progress: 65, lead: "Principal Architect" },
    { id: "proj-3", name: "One Auth Universal Single Sign-On", status: "In Review", progress: 95, lead: "Identity Team" },
  ],
  invoices: [
    { id: "inv-101", invoice_number: "INV-2026-001", customer_name: "Acme Corporation", amount: 43500, status: "Paid", issue_date: "2026-10-01", due_date: "2026-10-31" },
    { id: "inv-102", invoice_number: "INV-2026-002", customer_name: "Stripe", amount: 84000, status: "Sent", issue_date: "2026-10-05", due_date: "2026-11-05" },
    { id: "inv-103", invoice_number: "INV-2026-003", customer_name: "Figma", amount: 19500, status: "Overdue", issue_date: "2026-09-01", due_date: "2026-10-01" },
  ],
  tickets: [
    { id: "tkt-501", title: "SAML SSO Assertion Verification Error", priority: "High", status: "In Progress", customer: "Acme Corporation", assignee: "Support Lead" },
    { id: "tkt-502", title: "Data Pipeline Ingestion Latency Alert", priority: "Medium", status: "Open", customer: "Stripe", assignee: "Data Platform" },
  ],
  roadmap_items: [
    { id: "rd-1", title: "Unified Twin Context Reasoning Engine", phase: "In Progress", quarter: "Q4 2026", team: "AI Systems" },
    { id: "rd-2", title: "Multi-Cloud One Access Gateway Bindings", phase: "Planned", quarter: "Q1 2027", team: "Infrastructure" },
    { id: "rd-3", title: "Dynamic Cross-Tenant Policy Enforcement", phase: "Shipped", quarter: "Q3 2026", team: "Governance" },
  ],
  employees: [
    { id: "emp-1", name: "Sarah Chen", role: "VP Customer Success", department: "Account Success", location: "San Francisco", status: "Active" },
    { id: "emp-2", name: "Alex Rivera", role: "Enterprise Sales Director", department: "Sales", location: "New York", status: "Active" },
    { id: "emp-3", name: "Dr. Aris Thorne", role: "Chief Scientist", department: "AI & Platform", location: "London", status: "Active" },
  ],
  contracts: [
    { id: "ctr-1", title: "Acme Corp Master Services Agreement", type: "Enterprise MSA", value: 180000, status: "Active", renewal_date: "2027-10-15" },
    { id: "ctr-2", title: "Stripe Cloud Computing Addendum", type: "Security Addendum", value: 350000, status: "Under Review", renewal_date: "2026-12-01" },
  ],
  articles: [
    { id: "art-1", title: "Building Autonomous Workbenches on Spine Fabric", status: "Published", author: "Editorial Team", published_date: "2026-10-10" },
    { id: "art-2", title: "Eliminating Cloudflare Egress Tolls with Vectorized State", status: "In Review", author: "Engineering", published_date: "2026-10-14" },
  ]
};

const CAPTURE_TARGETS = [
  // Common Shell & Home surfaces
  {
    domain: "common",
    id: "home",
    route: "/workspace/home",
    projectionHint: "account-success",
    description: "Daily Brief assembled by Twin — operational command centre with stable shell",
    category: "Common",
    breakpoints: ["desktop", "mobile"],
  },
  {
    domain: "common",
    id: "my-work",
    route: "/workspace/my-work",
    projectionHint: "account-success",
    description: "Personal operational view across all assignments, tasks, and recent priorities",
    category: "Common",
    breakpoints: ["desktop"],
  },
  {
    domain: "common",
    id: "tasks",
    route: "/workspace/tasks",
    projectionHint: "account-success",
    description: "Operational task management and priority assignments across workstreams",
    category: "Common",
    breakpoints: ["desktop"],
  },
  {
    domain: "common",
    id: "approvals",
    route: "/workspace/approvals",
    projectionHint: "account-success",
    description: "Governed human-in-the-loop review queue for autonomous Twin actions",
    category: "Common",
    breakpoints: ["desktop"],
  },
  {
    domain: "common",
    id: "queue",
    route: "/workspace/queue",
    projectionHint: "account-success",
    description: "Priority work queue organized by attention urgency and business impact",
    category: "Common",
    breakpoints: ["desktop"],
  },
  {
    domain: "common",
    id: "notes",
    route: "/workspace/personal/notes",
    projectionHint: "personal",
    description: "Personal Notes and governed working context connected to Spine memory",
    category: "Common",
    breakpoints: ["desktop"],
  },
  {
    domain: "common",
    id: "knowledge",
    route: "/workspace/personal/knowledge",
    projectionHint: "personal",
    description: "Governed knowledge base and context retrieval for personal workflows",
    category: "Common",
    breakpoints: ["desktop"],
  },

  // FounderOps
  {
    domain: "founderops",
    id: "dashboard",
    route: "/workspace/work/founderops/dashboard",
    projectionHint: "founderops",
    description: "Founder Operating Overview — decisions needing action, blockers, and verified executions",
    category: "FounderOps",
    breakpoints: ["desktop"],
  },
  {
    domain: "founderops",
    id: "cockpit",
    route: "/workspace/work/founderops/founder-ops",
    projectionHint: "founderops",
    description: "Founder's Cockpit — unified 14-entity telemetry covering MRR, pipeline, campaigns, and OKRs",
    category: "FounderOps",
    breakpoints: ["desktop", "mobile"],
  },
  {
    domain: "founderops",
    id: "strategy-leadership",
    route: "/workspace/work/founderops/strategy-leadership",
    projectionHint: "founderops",
    description: "Strategic Leadership & Corporate Governance command view",
    category: "FounderOps",
    breakpoints: ["desktop"],
  },

  // Sales
  {
    domain: "sales",
    id: "dashboard",
    route: "/workspace/work/salesops/dashboard",
    projectionHint: "salesops",
    description: "Sales Operations Command Dashboard with quota pacing, pipeline health, and velocity",
    category: "Sales",
    breakpoints: ["desktop"],
  },
  {
    domain: "sales",
    id: "pipeline",
    route: "/workspace/work/salesops/pipeline",
    projectionHint: "salesops",
    description: "Enterprise Pipeline View — multi-stage deals, probabilities, and expected close dates",
    category: "Sales",
    breakpoints: ["desktop", "mobile"],
  },
  {
    domain: "sales",
    id: "deals",
    route: "/workspace/work/salesops/deals",
    projectionHint: "salesops",
    description: "Active Enterprise Deals execution table with revenue impact and stage posture",
    category: "Sales",
    breakpoints: ["desktop"],
  },

  // Marketing
  {
    domain: "marketing",
    id: "dashboard",
    route: "/workspace/work/marketing/dashboard",
    projectionHint: "marketing",
    description: "Marketing Operations Dashboard — lead generation velocity and campaign ROI metrics",
    category: "Marketing",
    breakpoints: ["desktop"],
  },
  {
    domain: "marketing",
    id: "campaigns",
    route: "/workspace/work/marketing/campaigns",
    projectionHint: "marketing",
    description: "Active Omnichannel Campaigns management with budget pacing and lead conversion",
    category: "Marketing",
    breakpoints: ["desktop"],
  },
  {
    domain: "marketing",
    id: "attribution",
    route: "/workspace/work/marketing/attribution",
    projectionHint: "marketing",
    description: "Multi-Touch Marketing Attribution and channel contribution modeling",
    category: "Marketing",
    breakpoints: ["desktop"],
  },

  // Finance
  {
    domain: "finance",
    id: "dashboard",
    route: "/workspace/work/finance/dashboard",
    projectionHint: "finance",
    description: "Financial Operations Overview — cash flow velocity, collections, and burn rate telemetry",
    category: "Finance",
    breakpoints: ["desktop"],
  },
  {
    domain: "finance",
    id: "invoices",
    route: "/workspace/work/finance/invoices",
    projectionHint: "finance",
    description: "Receivables & Invoice Management — live statuses, aging, and automated follow-ups",
    category: "Finance",
    breakpoints: ["desktop"],
  },
  {
    domain: "finance",
    id: "forecasting",
    route: "/workspace/work/finance/forecasting",
    projectionHint: "finance",
    description: "Financial Forecasting & Budget Projections model view",
    category: "Finance",
    breakpoints: ["desktop"],
  },

  // Business Operations (BizOps)
  {
    domain: "bizops",
    id: "command-center",
    route: "/workspace/work/bizops/command-center",
    projectionHint: "bizops",
    description: "Operations Command Center — cross-functional telemetry across pipeline, churn, and incidents",
    category: "Business Operations",
    breakpoints: ["desktop"],
  },
  {
    domain: "bizops",
    id: "strategic-hub",
    route: "/workspace/work/bizops/strategic-hub",
    projectionHint: "bizops",
    description: "Strategic Hub — executive cross-department alignment and objective tracking",
    category: "Business Operations",
    breakpoints: ["desktop"],
  },
  {
    domain: "bizops",
    id: "workflows",
    route: "/workspace/work/bizops/workflows",
    projectionHint: "bizops",
    description: "Active Business Workflows execution monitor and automation health",
    category: "Business Operations",
    breakpoints: ["desktop"],
  },

  // Revenue Operations (RevOps)
  {
    domain: "revops",
    id: "dashboard",
    route: "/workspace/work/revops/dashboard",
    projectionHint: "revops",
    description: "Revenue Operations Command Overview — full funnel velocity and conversion benchmarks",
    category: "Revenue Operations",
    breakpoints: ["desktop"],
  },
  {
    domain: "revops",
    id: "pipeline",
    route: "/workspace/work/revops/pipeline",
    projectionHint: "revops",
    description: "Consolidated Revenue Pipeline tracking stage migration and sales cycle length",
    category: "Revenue Operations",
    breakpoints: ["desktop"],
  },
  {
    domain: "revops",
    id: "forecast",
    route: "/workspace/work/revops/forecast",
    projectionHint: "revops",
    description: "Quota Attainment and Revenue Forecast modeling",
    category: "Revenue Operations",
    breakpoints: ["desktop"],
  },

  // Account Success
  {
    domain: "account-success",
    id: "dashboard",
    route: "/workspace/work/account-success/dashboard",
    projectionHint: "account-success",
    description: "Customer Success & Retention Hub — portfolio health scores and renewal radar",
    category: "Account Success",
    breakpoints: ["desktop"],
  },
  {
    domain: "account-success",
    id: "account-health",
    route: "/workspace/accounts/acme-corp",
    projectionHint: "account-success",
    fixture: "account-at-risk",
    description: "Acme Corporation Account 360 — active health degradation alert, KPI strip, and renewal risk",
    category: "Account Success",
    breakpoints: ["desktop", "mobile"],
  },
  {
    domain: "account-success",
    id: "twin-action",
    route: "/workspace/accounts/acme-corp",
    projectionHint: "account-success",
    fixture: "account-awaiting-approval",
    description: "Contextual Twin Intervention — automated recovery proposal awaiting human-in-the-loop review",
    category: "Account Success",
    breakpoints: ["desktop"],
  },

  // Technical Account Success
  {
    domain: "technical-account-success",
    id: "dashboard",
    route: "/workspace/work/technical-account-success/dashboard",
    projectionHint: "technical-account-success",
    description: "Technical Account Success Command Hub — API reliability, connector latency, and escalations",
    category: "Technical Account Success",
    breakpoints: ["desktop"],
  },
  {
    domain: "technical-account-success",
    id: "integration-health",
    route: "/workspace/work/technical-account-success/integration-health",
    projectionHint: "technical-account-success",
    description: "Connector and Integration Health monitoring across customer deployment environments",
    category: "Technical Account Success",
    breakpoints: ["desktop"],
  },

  // Service
  {
    domain: "service",
    id: "dashboard",
    route: "/workspace/work/service/dashboard",
    projectionHint: "service",
    description: "Service Delivery Dashboard — customer satisfaction (CSAT) and resolution posture",
    category: "Services",
    breakpoints: ["desktop"],
  },
  {
    domain: "service",
    id: "sla",
    route: "/workspace/work/service/sla-dashboard",
    projectionHint: "service",
    description: "SLA Management Dashboard — response thresholds, breaches, and service commitments",
    category: "Services",
    breakpoints: ["desktop"],
  },

  // Support
  {
    domain: "support",
    id: "dashboard",
    route: "/workspace/work/support/dashboard",
    projectionHint: "support",
    description: "Support Operations Hub — ticket velocity, triage priorities, and customer impact",
    category: "Support",
    breakpoints: ["desktop"],
  },
  {
    domain: "support",
    id: "tickets",
    route: "/workspace/work/support/tickets",
    projectionHint: "support",
    description: "Active Support Queue — tiered escalation management and resolution timeline",
    category: "Support",
    breakpoints: ["desktop"],
  },

  // Product Engineering
  {
    domain: "product-engineering",
    id: "dashboard",
    route: "/workspace/work/product-engineering/dashboard",
    projectionHint: "product-engineering",
    description: "Engineering Operations Dashboard — sprint velocity, incident rate, and release calendar",
    category: "Product & Engineering",
    breakpoints: ["desktop"],
  },
  {
    domain: "product-engineering",
    id: "roadmap",
    route: "/workspace/work/product-engineering/roadmap",
    projectionHint: "product-engineering",
    description: "Product Roadmap — strategic feature deliverables across planned, in-progress, and shipped",
    category: "Product & Engineering",
    breakpoints: ["desktop"],
  },
  {
    domain: "product-engineering",
    id: "sprints",
    route: "/workspace/work/product-engineering/sprints",
    projectionHint: "product-engineering",
    description: "Sprint Management & Burndown — engineering workload distribution and issue velocity",
    category: "Product & Engineering",
    breakpoints: ["desktop"],
  },

  // Human Resources
  {
    domain: "humanresources",
    id: "dashboard",
    route: "/workspace/work/humanresources/dashboard",
    projectionHint: "humanresources",
    description: "People Operations Dashboard — headcount distribution and organizational structure",
    category: "Human Resources",
    breakpoints: ["desktop"],
  },
  {
    domain: "humanresources",
    id: "people",
    route: "/workspace/work/humanresources/people",
    projectionHint: "humanresources",
    description: "People Directory — verified employee rosters, role authority, and reporting hierarchy",
    category: "Human Resources",
    breakpoints: ["desktop"],
  },
  {
    domain: "humanresources",
    id: "positions",
    route: "/workspace/work/humanresources/positions",
    projectionHint: "humanresources",
    description: "Open Positions & Requisitions — recruiting velocity and talent pipeline",
    category: "Human Resources",
    breakpoints: ["desktop"],
  },

  // Legal
  {
    domain: "legal",
    id: "dashboard",
    route: "/workspace/work/legal/dashboard",
    projectionHint: "legal",
    description: "Legal & Regulatory Overview — contract postures, renewal risk, and compliance tracking",
    category: "Legal",
    breakpoints: ["desktop"],
  },
  {
    domain: "legal",
    id: "contracts",
    route: "/workspace/work/legal/contracts",
    projectionHint: "legal",
    description: "Contract Lifecycle Management — MSA negotiation, executed agreements, and redlines",
    category: "Legal",
    breakpoints: ["desktop"],
  },
  {
    domain: "legal",
    id: "compliance",
    route: "/workspace/work/legal/compliance",
    projectionHint: "legal",
    description: "Regulatory Compliance Audit Registry — posture evaluations and policy enforcement",
    category: "Legal",
    breakpoints: ["desktop"],
  },

  // Content
  {
    domain: "content",
    id: "dashboard",
    route: "/workspace/work/content/dashboard",
    projectionHint: "content",
    description: "Content Operations Center — asset pipeline from draft to published across all channels",
    category: "Content",
    breakpoints: ["desktop"],
  },
  {
    domain: "content",
    id: "articles",
    route: "/workspace/work/content/articles",
    projectionHint: "content",
    description: "Editorial Article Management — collaborative drafting, technical review, and sign-off",
    category: "Content",
    breakpoints: ["desktop"],
  },
  {
    domain: "content",
    id: "calendar",
    route: "/workspace/work/content/calendar",
    projectionHint: "content",
    description: "Omnichannel Publication Schedule and editorial delivery timeline",
    category: "Content",
    breakpoints: ["desktop"],
  },

  // Business Intelligence
  {
    domain: "business-intelligence",
    id: "dashboard",
    route: "/workspace/work/business-intelligence/dashboard",
    projectionHint: "business-intelligence",
    description: "Executive Intelligence Dashboard — cross-department metrics, predictive trends, and benchmarks",
    category: "Business Intelligence",
    breakpoints: ["desktop"],
  },
  {
    domain: "business-intelligence",
    id: "metrics",
    route: "/workspace/work/business-intelligence/metrics",
    projectionHint: "business-intelligence",
    description: "Telemetry & Metric Dictionary — real-time data flows and aggregated signals",
    category: "Business Intelligence",
    breakpoints: ["desktop"],
  },

  // Campaigns
  {
    domain: "campaigns",
    id: "dashboard",
    route: "/workspace/work/campaigns/dashboard",
    projectionHint: "campaigns",
    description: "Campaign Execution Hub — multi-channel acquisition and conversion optimization",
    category: "Campaigns",
    breakpoints: ["desktop"],
  },
  {
    domain: "campaigns",
    id: "campaigns",
    route: "/workspace/work/campaigns/campaigns",
    projectionHint: "campaigns",
    description: "Active Campaign Workstream tracking spend efficiency and CAC benchmarks",
    category: "Campaigns",
    breakpoints: ["desktop"],
  },

  // Knowledge Management
  {
    domain: "knowledge-management",
    id: "dashboard",
    route: "/workspace/work/knowledge-management/dashboard",
    projectionHint: "knowledge-management",
    description: "Enterprise Knowledge Base — institutional memory and governed documentation assets",
    category: "Knowledge Management",
    breakpoints: ["desktop"],
  },
  {
    domain: "knowledge-management",
    id: "knowledge",
    route: "/workspace/work/knowledge-management/knowledge",
    projectionHint: "knowledge-management",
    description: "Knowledge Repository Explorer with semantic indexing and context lineage",
    category: "Knowledge Management",
    breakpoints: ["desktop"],
  },

  // Book of Records
  {
    domain: "book-of-records",
    id: "dashboard",
    route: "/workspace/work/book-of-records/dashboard",
    projectionHint: "book-of-records",
    description: "Immutable Audit Ledger — enterprise governance records, decisions, and system lineage",
    category: "Book of Records",
    breakpoints: ["desktop"],
  },
  {
    domain: "book-of-records",
    id: "audit-trail",
    route: "/workspace/work/book-of-records/audit-trail",
    projectionHint: "book-of-records",
    description: "System Event Audit Trail — cryptographic verification of all operations and state transitions",
    category: "Book of Records",
    breakpoints: ["desktop"],
  },
  {
    domain: "book-of-records",
    id: "decisions",
    route: "/workspace/work/book-of-records/decisions",
    projectionHint: "book-of-records",
    description: "Governed Decision Register — historic record of approved proposals, actors, and rationale",
    category: "Book of Records",
    breakpoints: ["desktop"],
  },
];

function convertToWebP(srcPng, destWebp) {
  const pyCode = `from PIL import Image; img = Image.open('${srcPng}'); img.save('${destWebp}', 'WEBP', quality=90)`;
  execSync(`python3 -c "${pyCode}"`);
}

async function run() {
  console.log("=== Launching Workbench Authentic Screenshot Capture Engine ===");
  const gitCommit = execSync("git rev-parse HEAD", { encoding: "utf8" }).trim();
  const gitDate = execSync("git log -1 --format=%cd --date=iso", { encoding: "utf8" }).trim();
  console.log(`Source Repository: spineworkspace-live @ ${gitCommit} (${gitDate})`);

  const browser = await chromium.launch({ channel: "chrome", headless: true });

  const capturedAssets = [];

  for (const target of CAPTURE_TARGETS) {
    const domainDir = path.join(DEST_IMAGE_DIR, target.domain);
    fs.mkdirSync(domainDir, { recursive: true });

    for (const bp of target.breakpoints) {
      const isMobile = bp === "mobile";
      const viewport = isMobile ? { width: 390, height: 844 } : { width: 1440, height: 900 };
      const fileBase = isMobile ? `${target.id}-mobile` : target.id;
      const destWebpRel = `images/workbench/${target.domain}/${fileBase}.webp`;
      const destWebpAbs = path.join(MARKETING_ROOT, "public", destWebpRel);
      const tempPng = path.join(domainDir, `${fileBase}.temp.png`);

      console.log(`\nCapturing [${target.domain}/${target.id}] (${bp}) -> ${destWebpRel}`);

      const page = await browser.newPage({ viewport });

      await page.setExtraHTTPHeaders({
        "x-workbench-qa": "true",
        "x-projection-hint": target.projectionHint,
      });

      // Prepare fixture and scripts
      const fixtureData = target.fixture ? getProjectionFixture(target.fixture) : null;

      await page.addInitScript(
        ({ domain, fixture, entities }) => {
          window.__WORKBENCH_QA_MODE__ = true;
          if (fixture?.projection) {
            window.__WORKBENCH_PROJECTION__ = fixture.projection;
          } else {
            window.__WORKBENCH_PROJECTION__ = {
              workspace: { department: domain, projectionId: domain },
            };
          }
          window.__WORKBENCH_ENTITIES__ = entities;
        },
        {
          domain: target.projectionHint,
          fixture: fixtureData,
          entities: COMMON_ENTITIES,
        }
      );

      try {
        const fullUrl = `${BASE_URL}${target.route}`;
        const response = await page.goto(fullUrl, { waitUntil: "domcontentloaded", timeout: 30000 });
        const statusCode = response?.status() ?? 0;

        // Allow fonts, dynamic imports, animations, and layouts to settle
        await page.waitForTimeout(2000);

        // Capture PNG
        await page.screenshot({ path: tempPng, fullPage: false });

        // Convert to WebP via Pillow
        convertToWebP(tempPng, destWebpAbs);
        fs.unlinkSync(tempPng);

        const fileSize = fs.statSync(destWebpAbs).size;
        console.log(`✓ Saved ${destWebpRel} (${Math.round(fileSize / 1024)} KB) [HTTP ${statusCode}]`);

        capturedAssets.push({
          target,
          breakpoint: bp,
          width: viewport.width,
          height: viewport.height,
          relativePath: destWebpRel,
          fileSize,
          statusCode,
          fixtureState: target.fixture || "deterministic-common-entities",
          capturedAt: new Date().toISOString(),
        });
      } catch (err) {
        console.error(`✗ Error capturing ${target.domain}/${target.id}:`, err.message);
      } finally {
        await page.close();
      }
    }
  }

  await browser.close();
  console.log(`\nTotal authentic assets captured: ${capturedAssets.length}`);

  // Generate Provenance Manifest
  generateProvenanceManifest(capturedAssets, gitCommit, gitDate);
}

function generateProvenanceManifest(assets, commit, commitDate) {
  let md = `# Workbench Screenshot Provenance Manifest\n\n`;
  md += `> **Audit & Visual QA Contract:** Every screenshot published to the Spine marketing website is captured directly from the authentic local \`spineworkspace-live\` Workbench application running genuine React components, styles, and approved deterministic demonstration fixtures. No synthetic, AI-generated, or mockup images are permitted.\n\n`;
  md += `## Source Execution Context\n\n`;
  md += `- **Application:** Spine Workspace Workbench (\`apps/web\`)\n`;
  md += `- **Framework:** Next.js 16 (Turbopack), Tailwind CSS, Lucide React\n`;
  md += `- **Source Git Commit:** \`${commit}\` (${commitDate})\n`;
  md += `- **Capture Tool:** Playwright with Local Headless Google Chrome (macOS)\n`;
  md += `- **Conversion:** High-Fidelity Lossless-Optimized WebP (Pillow)\n`;
  md += `- **Total Assets Generated:** ${assets.length}\n`;
  md += `- **Generated Date:** ${new Date().toISOString()}\n\n`;

  md += `## Asset Library Table\n\n`;
  md += `| Category | Domain | Asset Path | Route | Fixture / State | Viewport | Size |\n`;
  md += `|---|---|---|---|---|---|---|\n`;

  for (const a of assets) {
    const kb = `${Math.round(a.fileSize / 1024)} KB`;
    md += `| ${a.target.category} | \`${a.target.domain}\` | [\`${a.relativePath}\`](/${a.relativePath}) | \`${a.target.route}\` | \`${a.fixtureState}\` | ${a.width}×${a.height} (${a.breakpoint}) | ${kb} |\n`;
  }

  md += `\n## Viewport Specifications\n\n`;
  md += `- **Desktop Primary:** 1440 × 900 px (16:10 standard desktop workbench viewport)\n`;
  md += `- **Mobile Responsive:** 390 × 844 px (iPhone 12/13/14 portrait viewport with collapsed navigation)\n\n`;

  md += `## Domain Coverage & Implementation Notes\n\n`;
  md += `1. **Common Shell (\`common/\`):** Displays the canonical \`WORKBENCH_SHELL\` left navigation bar (Home, My Work, Communications, Personal, Work, Platform, Administration), unified search, breadcrumbs, and live contextual Twin panel.\n`;
  md += `2. **Domain Workspaces:** All 18 registered operational domains adapt the Work section in accordance with the tenant projection while preserving the persistent shell.\n`;
  md += `3. **Twin Invariants:** Authentic Twin panels render either live contextual assistance or pending action proposals awaiting human-in-the-loop governance approval.\n`;

  fs.mkdirSync(path.dirname(PROVENANCE_PATH), { recursive: true });
  fs.writeFileSync(PROVENANCE_PATH, md, "utf8");
  console.log(`\n✓ Provenance manifest written to ${PROVENANCE_PATH}`);
}

run().catch((err) => {
  console.error("Capture failed:", err);
  process.exit(1);
});
