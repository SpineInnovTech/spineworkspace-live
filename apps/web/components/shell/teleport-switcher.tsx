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
  X} from "lucide-react";
import { useRouter } from "next/navigation";
import { useAuthenticatedUser } from "@/lib/hooks/use-authenticated-user";
import { useDepartment } from "@/components/providers/department-provider";
import { resolveProjectionLabel, workspaceViewHref } from "./teleport-navigation";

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
    color: "var(--iw-text-muted)",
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
    color: "var(--iw-text-secondary)",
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
  const { user, status, refreshIdentity } = useAuthenticatedUser();
  const { profile, workViews } = useDepartment();
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState<string>("all");
  const returnFocusRef = useRef<HTMLElement | null>(null);

  const availableDomains = useMemo(() => {
    if (status !== "authenticated") return [];
    const granted = new Set((user?.accessibleDomains ?? []).map(resolveProjectionLabel).filter(Boolean));
    return TELEPORT_DOMAINS.flatMap((domain) => {
      const projection = resolveProjectionLabel(domain.id);
      if (!projection || !granted.has(projection)) return [];
      const href = workspaceViewHref(projection);
      if (!href) return [];
      const isResolved = profile?.status === "configured"
        && resolveProjectionLabel(profile.projectionId ?? "") === projection;
      const views = isResolved ? workViews.flatMap((view) => {
        const menuItem = profile?.workMenu?.items.find((item) => item.viewId === view.id || item.href === view.href);
        if (profile?.workMenu && menuItem?.status !== "available") return [];
        const viewHref = workspaceViewHref(projection, view.path, menuItem?.href ?? view.href);
        return viewHref ? [{ id: view.id, label: view.label, href: viewHref }] : [];
      }) : [];
      return [{ ...domain, projection, href, views }];
    });
  }, [status, user?.accessibleDomains, profile, workViews]);

  const filteredDomains = useMemo(() => {
    return availableDomains.filter((domain) => {
      const matchesSearch =
        domain.name.toLowerCase().includes(search.toLowerCase()) ||
        domain.subdomain.toLowerCase().includes(search.toLowerCase()) ||
        domain.description.toLowerCase().includes(search.toLowerCase()) ||
        domain.primaryTwin.toLowerCase().includes(search.toLowerCase()) ||
        domain.views.some((v) => v.label.toLowerCase().includes(search.toLowerCase()));

      const matchesCategory = activeCategory === "all" || domain.category === activeCategory;

      return matchesSearch && matchesCategory;
    });
  }, [availableDomains, search, activeCategory]);

  if (!isOpen) return null;

  const handleTeleport = (href: string) => {
    onClose();
    // Stay in the authenticated Web shell. Solution hosts own marketing and
    // entry; the selected workspace route performs its own server authorization.
    router.push(href);
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => { if (!open) onClose(); }}>
      <DialogContent
        className="top-4 translate-y-0 gap-0 rounded-2xl border border-border bg-card p-0 shadow-2xl overflow-hidden flex flex-col max-h-[calc(100dvh-2rem)] sm:top-20 sm:max-h-[calc(100dvh-6rem)] sm:max-w-3xl"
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
          <Compass className="size-5 shrink-0 text-primary" aria-hidden="true" />
          <input
            type="text"
            aria-label="Search work views"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search workspaces and views"
            className="min-w-0 flex-1 bg-transparent text-sm text-foreground placeholder:text-muted-foreground focus:outline-none"
          />
          <div className="flex items-center gap-1.5">
            <button type="button" onClick={onClose} aria-label="Close work view search" className="inline-flex size-9 shrink-0 items-center justify-center rounded-md text-muted-foreground hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
              <X className="size-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Category Pills */}
        <div role="group" aria-label="Filter work views" className="flex shrink-0 items-center gap-1.5 px-4 py-2 border-b border-border/60 bg-muted/10 overflow-x-auto">
          {[
            { id: "all", label: "All views" },
            { id: "executive", label: "Executive" },
            { id: "revenue", label: "Revenue & GTM" },
            { id: "operations", label: "Operations" },
            { id: "product_eng", label: "Product & Eng" },
            { id: "governance", label: "Governance & Security" },
          ].map((cat) => (
            <button
              key={cat.id}
              type="button"
              aria-pressed={activeCategory === cat.id}
              onClick={() => setActiveCategory(cat.id)}
              className={`min-h-9 shrink-0 rounded-full px-3 py-1 text-xs font-medium whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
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
        <div className="min-h-0 flex-1 overflow-y-auto p-3 divide-y divide-border/40 space-y-2 sm:p-4">
          {status !== "authenticated" ? (
            <div className="py-12 text-center text-muted-foreground text-sm">
              {status === "loading" ? "Loading your workspaces…" : status === "unauthenticated" ? "Sign in to find your workspaces." : (
                <>
                  <p>Workspace navigation is temporarily unavailable.</p>
                  <button type="button" onClick={() => void refreshIdentity()} className="mt-3 rounded-md border px-3 py-2 text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">Try again</button>
                </>
              )}
            </div>
          ) : filteredDomains.length === 0 ? (
            <div className="py-12 text-center text-muted-foreground text-sm">
              {availableDomains.length === 0 ? "No workspaces are available for this account." : `No matching workspaces or views found for "${search}".`}
            </div>
          ) : (
            filteredDomains.map((domain) => {
              const Icon = domain.icon;
              const isCurrent = resolveProjectionLabel(currentDomain ?? "") === domain.projection;
              return (
                <div
                  key={domain.id}
                  className={`pt-3 first:pt-0 group rounded-xl p-3 transition hover:bg-muted/40 ${
                    isCurrent ? "border border-primary/40 bg-primary/5" : ""
                  }`}
                >
                  <button
                    type="button"
                    aria-label={`Open ${domain.name}`}
                    onClick={() => handleTeleport(domain.href)}
                    className="flex w-full items-start gap-3 rounded-lg text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                  >
                    <span
                      className="flex size-9 shrink-0 items-center justify-center rounded-lg"
                      style={{ backgroundColor: `color-mix(in srgb, ${domain.color} 12%, transparent)`, color: domain.color }}
                    >
                      <Icon className="size-4.5" aria-hidden="true" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
                        <span className="text-sm font-semibold text-foreground group-hover:text-primary transition-colors">
                          {domain.name}
                        </span>
                        {isCurrent && (
                          <span className="rounded bg-primary/10 px-1.5 py-0.5 text-[10px] font-medium text-[#005A9E] dark:text-blue-300">
                            Current
                          </span>
                        )}
                      </span>
                      <span className="mt-1 block text-xs leading-5 text-muted-foreground">
                        {domain.description}
                      </span>
                    </span>
                    <ArrowRight className="mt-2 size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
                  </button>

                  {/* Sub-view shortcuts */}
                  <div className="mt-2.5 flex flex-wrap gap-1.5 sm:pl-12">
                    {domain.views.map((v) => (
                      <button
                        key={v.id}
                        type="button"
                        onClick={() => handleTeleport(v.href)}
                        className="min-h-8 rounded-md border border-border bg-background/80 px-2 py-1 text-xs text-muted-foreground hover:border-primary hover:text-primary transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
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
        <div className="flex shrink-0 items-center justify-between gap-3 border-t border-border px-4 py-2.5 bg-muted/20 text-xs text-muted-foreground">
          <span>Choose a workspace or view.</span>
          <span role="status" className="shrink-0 tabular-nums">{filteredDomains.length} {filteredDomains.length === 1 ? "result" : "results"}</span>
        </div>
      </DialogContent>
    </Dialog>
  );
}
