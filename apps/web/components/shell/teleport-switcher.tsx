"use client";

import { useState, useMemo, useRef } from "react";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import {
  Compass, 
  TrendingUp, 
  Megaphone,
  BadgeDollarSign,
  Workflow,
  Layers,
  Code,
  Briefcase,
  Server, 
  Send,
  BookOpen, 
  LifeBuoy,
  Palette,
  ShieldCheck,
  Cpu,
  Crown,  
  ArrowRight,
  Sparkles} from "lucide-react";
import { useRouter } from "next/navigation";

export interface TeleportDomain {
  id: string;
  name: string;
  subdomain: string;
  host: string;
  icon: any;
  category: "executive" | "revenue" | "operations" | "product_eng" | "governance" | "platform";
  color: string;
  description: string;
  primaryTwin: string;
  views: { id: string; label: string; path: string }[];
}

export const TELEPORT_DOMAINS: TeleportDomain[] = [
  {
    id: "founderops",
    name: "Founder Ops",
    subdomain: "founderops",
    host: "founderops.spineworkspace.com",
    icon: Crown,
    category: "executive",
    color: "#8b5cf6",
    description: "Executive Portfolio, Strategy & Org Health",
    primaryTwin: "Founder Twin",
    views: [
      { id: "strategy", label: "Executive Strategy", path: "strategy" },
      { id: "runway", label: "Cash Runway & Burn", path: "runway" },
      { id: "kpis", label: "Departmental OKRs", path: "kpis" },
    ],
  },
  {
    id: "sales",
    name: "Sales Pipeline",
    subdomain: "sales",
    host: "sales.spineworkspace.com",
    icon: TrendingUp,
    category: "revenue",
    color: "var(--iw-info)",
    description: "Revenue Pipeline, Deal Velocity & MEDDPICC",
    primaryTwin: "Sales Twin",
    views: [
      { id: "pipeline", label: "Deal Pipeline", path: "pipeline" },
      { id: "leads", label: "Inbound Leads", path: "leads" },
      { id: "forecast", label: "Quarterly Forecast", path: "forecast" },
    ],
  },
  {
    id: "account-success",
    name: "Account Success",
    subdomain: "account-success",
    host: "account-success.spineworkspace.com",
    icon: Briefcase,
    category: "revenue",
    color: "#14b8a6",
    description: "Whitespace Mapping & Tier Utilization",
    primaryTwin: "Account Success Twin",
    views: [
      { id: "whitespace", label: "Whitespace Map", path: "whitespace" },
      { id: "contracts", label: "Contract Milestones", path: "contracts" },
      { id: "tiers", label: "Tier Upgrades", path: "tiers" },
    ],
  },
  {
    id: "technical-account-success",
    name: "Technical Account Success",
    subdomain: "technical-account-success",
    host: "technical-account-success.spineworkspace.com",
    icon: Server,
    category: "operations",
    color: "#0284c7",
    description: "API Quotas, Webhook Latency & Solutions",
    primaryTwin: "TAM Twin",
    views: [
      { id: "api-health", label: "API Quotas", path: "api-health" },
      { id: "webhooks", label: "Webhook Latency", path: "webhooks" },
      { id: "tam-roadmap", label: "Solutions Roadmap", path: "tam-roadmap" },
    ],
  },
  {
    id: "businessops",
    name: "Business Operations",
    subdomain: "businessops",
    host: "businessops.spineworkspace.com",
    icon: Workflow,
    category: "operations",
    color: "#8b5cf6",
    description: "Delivery, Utilization, SLAs & Exceptions",
    primaryTwin: "BizOps Twin",
    views: [
      { id: "projects", label: "Project Delivery", path: "projects" },
      { id: "utilization", label: "Team Utilization", path: "utilization" },
      { id: "exceptions", label: "Delivery Exceptions", path: "exceptions" },
    ],
  },
  {
    id: "finance",
    name: "Finance & Treasury",
    subdomain: "finance",
    host: "finance.spineworkspace.com",
    icon: BadgeDollarSign,
    category: "executive",
    color: "var(--iw-warning)",
    description: "ARR Waterfall, ASC 606 & Bank Reconciliation",
    primaryTwin: "Finance Twin",
    views: [
      { id: "waterfall", label: "ARR Waterfall", path: "waterfall" },
      { id: "invoices", label: "Billing Invoices", path: "invoices" },
      { id: "reconciliation", label: "Stripe Ledgers", path: "reconciliation" },
    ],
  },
  {
    id: "revops",
    name: "RevOps",
    subdomain: "revops",
    host: "revops.spineworkspace.com",
    icon: TrendingUp,
    category: "revenue",
    color: "#ec4899",
    description: "Pipeline, Forecast, Quota & Handoff",
    primaryTwin: "RevOps Twin",
    views: [
      { id: "pipeline", label: "Revenue Pipeline", path: "pipeline" },
      { id: "forecast", label: "Revenue Forecast", path: "forecast" },
      { id: "quota", label: "Quota Attainment", path: "quota" },
    ],
  },
  {
    id: "marketing",
    name: "Marketing & Attribution",
    subdomain: "marketing",
    host: "marketing.spineworkspace.com",
    icon: Megaphone,
    category: "revenue",
    color: "#ec4899",
    description: "Multi-Touch Attribution & Campaign Spend",
    primaryTwin: "Marketing Twin",
    views: [
      { id: "campaigns", label: "Active Campaigns", path: "campaigns" },
      { id: "attribution", label: "Attribution Model", path: "attribution" },
      { id: "funnel", label: "MQL to SQL Funnel", path: "funnel" },
    ],
  },
  {
    id: "content",
    name: "Content",
    subdomain: "content",
    host: "content.spineworkspace.com",
    icon: Send,
    category: "revenue",
    color: "#f43f5e",
    description: "Content Creation, Publishing & Analytics",
    primaryTwin: "Content Twin",
    views: [
      { id: "articles", label: "Articles", path: "articles" },
      { id: "calendar", label: "Content Calendar", path: "calendar" },
      { id: "analytics", label: "Content Analytics", path: "analytics" },
    ],
  },
  {
    id: "service",
    name: "Service",
    subdomain: "service",
    host: "service.spineworkspace.com",
    icon: LifeBuoy,
    category: "operations",
    color: "#ea580c",
    description: "Customer Service & Support Operations",
    primaryTwin: "Service Twin",
    views: [
      { id: "tickets", label: "Tickets", path: "tickets" },
      { id: "customers", label: "Customers", path: "customers" },
      { id: "knowledge", label: "Knowledge", path: "knowledge" },
    ],
  },
  {
    id: "productengineering",
    name: "Product Engineering",
    subdomain: "productengineering",
    host: "productengineering.spineworkspace.com",
    icon: Code,
    category: "product_eng",
    color: "#64748b",
    description: "DORA Metrics, Roadmap, Features, Sprints & Deployments",
    primaryTwin: "Product Engineering Twin",
    views: [
      { id: "dora", label: "DORA Metrics", path: "dora" },
      { id: "roadmap", label: "Product Roadmap", path: "roadmap" },
      { id: "features", label: "Feature Tracking", path: "features" },
      { id: "sprints", label: "Sprint Planning", path: "sprints" },
    ],
  },
  {
    id: "personal",
    name: "Personal",
    subdomain: "personal",
    host: "personal.spineworkspace.com",
    icon: Layers,
    category: "operations",
    color: "var(--iw-warning)",
    description: "Personal Tasks, Notes & Calendar",
    primaryTwin: "Personal Twin",
    views: [
      { id: "tasks", label: "Tasks", path: "tasks" },
      { id: "notes", label: "Notes", path: "notes" },
      { id: "calendar", label: "Calendar", path: "calendar" },
    ],
  },
  {
    id: "humanresources",
    name: "Human Resources",
    subdomain: "humanresources",
    host: "humanresources.spineworkspace.com",
    icon: Briefcase,
    category: "operations",
    color: "#ec4899",
    description: "Employees, Payroll, Benefits & Recruiting",
    primaryTwin: "HR Twin",
    views: [
      { id: "employees", label: "Employees", path: "employees" },
      { id: "positions", label: "Open Positions", path: "positions" },
      { id: "benefits", label: "Benefits", path: "benefits" },
    ],
  },
  {
    id: "legal",
    name: "Legal & Compliance",
    subdomain: "legal",
    host: "legal.spineworkspace.com",
    icon: ShieldCheck,
    category: "governance",
    color: "#059669",
    description: "Contracts, Compliance & Regulatory",
    primaryTwin: "Legal Twin",
    views: [
      { id: "contracts", label: "Contracts", path: "contracts" },
      { id: "compliance", label: "Compliance", path: "compliance" },
      { id: "risk", label: "Risk", path: "risk" },
    ],
  },
  {
    id: "support",
    name: "Support & Escalations",
    subdomain: "support",
    host: "support.spineworkspace.com",
    icon: LifeBuoy,
    category: "operations",
    color: "#ea580c",
    description: "Ticket Triage, SLA Breach & Reply Macros",
    primaryTwin: "Support Twin",
    views: [
      { id: "queue", label: "Triage Queue", path: "queue" },
      { id: "escalations", label: "Escalations Radar", path: "escalations" },
      { id: "macros", label: "Governed Macros", path: "macros" },
    ],
  },
  {
    id: "ops",
    name: "Cloud Infrastructure Ops",
    subdomain: "ops",
    host: "ops.spineworkspace.com",
    icon: Cpu,
    category: "governance",
    color: "#475569",
    description: "Compute Ingestion, Egress & Rightsizing",
    primaryTwin: "Cloud Ops Twin",
    views: [
      { id: "compute", label: "Workers CPU & Memory", path: "compute" },
      { id: "egress", label: "Network Egress Costs", path: "egress" },
      { id: "rightsizing", label: "Resource Rightsizing", path: "rightsizing" },
    ],
  },
  {
    id: "brandstore",
    name: "BrandStore",
    subdomain: "brandstore",
    host: "brandstore.spineworkspace.com",
    icon: Palette,
    category: "operations",
    color: "#d946ef",
    description: "Brand Asset Compliance & Design Guidelines",
    primaryTwin: "BrandStore Twin",
    views: [
      { id: "assets", label: "Vector Asset Catalog", path: "assets" },
      { id: "guidelines", label: "Brand Guidelines", path: "guidelines" },
      { id: "audit", label: "Compliance Audit", path: "audit" },
    ],
  },
  {
    id: "orgmemory",
    name: "Org Memory",
    subdomain: "orgmemory",
    host: "orgmemory.spineworkspace.com",
    icon: BookOpen,
    category: "governance",
    color: "#0d9488",
    description: "Continuity Records & Knowledge Base",
    primaryTwin: "Memory Twin",
    views: [
      { id: "episodes", label: "Episodes", path: "episodes" },
      { id: "decisions", label: "Decisions", path: "decisions" },
      { id: "learnings", label: "Learnings", path: "learnings" },
    ],
  },
];

interface TeleportSwitcherProps {
  currentDomain?: string;
  isOpen: boolean;
  onClose: () => void;
}

export function TeleportSwitcher({ currentDomain, isOpen, onClose }: TeleportSwitcherProps) {
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState<string>("all");
  const returnFocusRef = useRef<HTMLElement | null>(null);

  const filteredDomains = useMemo(() => {
    return TELEPORT_DOMAINS.filter((domain) => {
      const matchesSearch =
        domain.name.toLowerCase().includes(search.toLowerCase()) ||
        domain.subdomain.toLowerCase().includes(search.toLowerCase()) ||
        domain.description.toLowerCase().includes(search.toLowerCase()) ||
        domain.primaryTwin.toLowerCase().includes(search.toLowerCase()) ||
        domain.views.some((v) => v.label.toLowerCase().includes(search.toLowerCase()));

      const matchesCategory = activeCategory === "all" || domain.category === activeCategory;

      return matchesSearch && matchesCategory;
    });
  }, [search, activeCategory]);

  if (!isOpen) return null;

  const handleTeleport = (domain: TeleportDomain, viewPath?: string) => {
    onClose();
    const cleanPath = viewPath?.trim().replace(/^\/+|\/+$/g, "");
    const targetPath = cleanPath
      ? cleanPath.startsWith(domain.id)
        ? `/workspace/work/${cleanPath}`
        : `/workspace/work/${domain.id}/${cleanPath}`
      : `/workspace/work/${domain.id}/dashboard`;

    // If local dev environment, route locally or cross-host
    const isLocalhost =
      typeof window !== "undefined" && window.location.hostname.includes("localhost");
    if (isLocalhost) {
      router.push(targetPath);
    } else {
      // In production, teleport across actual subdomain
      const protocol = window.location.protocol;
      window.location.href = `${protocol}//${domain.host}${targetPath}`;
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => { if (!open) onClose(); }}>
      <DialogContent
        className="top-20 translate-y-0 gap-0 rounded-2xl border border-border bg-card p-0 shadow-2xl overflow-hidden flex flex-col max-h-[80vh] sm:max-w-3xl"
        showCloseButton={false}
        aria-describedby={undefined}
        onOpenAutoFocus={() => {
          returnFocusRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
        }}
        onCloseAutoFocus={(event) => {
          event.preventDefault();
          if (returnFocusRef.current?.isConnected) returnFocusRef.current.focus();
        }}
      >
        <DialogTitle className="sr-only">Find a work view</DialogTitle>
        {/* Search Bar */}
        <div className="flex items-center gap-3 border-b border-border px-4 py-3.5 bg-muted/20">
          <Compass className="size-5 text-primary animate-spin-slow" />
          <input
            type="text"
            aria-label="Search work views"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Teleport to any domain workbench, Twin, or view... (e.g. 'sales', 'dora', 'runway', 'soc2')"
            className="flex-1 bg-transparent text-sm text-foreground placeholder:text-muted-foreground focus:outline-none"
          />
          <div className="flex items-center gap-1.5">
            <button type="button" onClick={onClose} aria-label="Close work view search" className="rounded bg-muted px-2 py-0.5 font-mono text-[10px] text-muted-foreground border focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
              ESC to exit
            </button>
          </div>
        </div>

        {/* Category Pills */}
        <div className="flex items-center gap-1.5 px-4 py-2 border-b border-border/60 bg-muted/10 overflow-x-auto">
          {[
            { id: "all", label: "All 14 Domains" },
            { id: "executive", label: "Executive" },
            { id: "revenue", label: "Revenue & GTM" },
            { id: "operations", label: "Operations" },
            { id: "product_eng", label: "Product & Eng" },
            { id: "governance", label: "Governance & Security" },
          ].map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setActiveCategory(cat.id)}
              className={`rounded-full px-3 py-1 text-xs font-medium whitespace-nowrap transition-colors ${
                activeCategory === cat.id
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:bg-secondary hover:text-foreground"
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {/* Domain Grid List */}
        <div className="flex-1 overflow-y-auto p-4 divide-y divide-border/40 space-y-3">
          {filteredDomains.length === 0 ? (
            <div className="py-12 text-center text-muted-foreground text-sm">
              No matching domain workbenches found for "{search}".
            </div>
          ) : (
            filteredDomains.map((domain) => {
              const Icon = domain.icon;
              const isCurrent = currentDomain === domain.subdomain || currentDomain === domain.id;
              return (
                <div
                  key={domain.id}
                  className={`pt-3 first:pt-0 group rounded-xl p-3 transition hover:bg-muted/40 ${
                    isCurrent ? "border border-primary/40 bg-primary/5" : ""
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <div
                      className="flex items-center gap-3 cursor-pointer flex-1"
                      onClick={() => handleTeleport(domain)}
                    >
                      <div
                        className="flex size-9 items-center justify-center rounded-lg"
                        style={{ backgroundColor: `${domain.color}20`, color: domain.color }}
                      >
                        <Icon className="size-4.5" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <h4 className="text-sm font-semibold text-foreground group-hover:text-primary transition-colors">
                            {domain.name}
                          </h4>
                          <span className="font-mono text-[10px] text-muted-foreground">
                            {domain.host}
                          </span>
                          {isCurrent && (
                            <span className="rounded bg-primary/20 px-1.5 py-0.2 text-[9px] font-bold text-primary uppercase">
                              Current
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-muted-foreground mt-0.5">
                          {domain.description} ·{" "}
                          <span className="text-foreground font-medium">{domain.primaryTwin}</span>
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleTeleport(domain)}
                      className="flex items-center gap-1 rounded-lg bg-secondary px-2.5 py-1 text-xs font-semibold text-foreground opacity-0 group-hover:opacity-100 transition-opacity hover:bg-primary hover:text-primary-foreground"
                    >
                      Teleport
                      <ArrowRight className="size-3" />
                    </button>
                  </div>

                  {/* Sub-view shortcuts */}
                  <div className="mt-2.5 flex flex-wrap gap-1.5 pl-12">
                    {domain.views.map((v) => (
                      <button
                        key={v.id}
                        type="button"
                        onClick={() => handleTeleport(domain, v.path)}
                        className="rounded-md border border-border bg-background/80 px-2 py-0.5 text-[11px] text-muted-foreground hover:border-primary hover:text-primary transition-colors"
                      >
                        → {v.label}
                      </button>
                    ))}
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Footer Hint */}
        <div className="flex items-center justify-between border-t border-border px-4 py-2.5 bg-muted/20 text-[11px] text-muted-foreground">
          <div className="flex items-center gap-2">
            <Sparkles className="size-3 text-primary" />
            <span>Continuity and Active Context are preserved across domain teleports.</span>
          </div>
          <span className="font-mono">14 Domains Activated</span>
        </div>
      </DialogContent>
    </Dialog>
  );
}
