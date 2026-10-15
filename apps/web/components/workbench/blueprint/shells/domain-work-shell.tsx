"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import {
  Code,
  Megaphone,
  CircleDollarSign,
  TrendingUp,
  Headphones,
  Layers,
  ChevronDown,
} from "lucide-react";

export type DomainWorkType =
  | "product-engineering"
  | "marketing"
  | "finance"
  | "revops"
  | "service";

export interface DomainWorkShellProps {
  domain: DomainWorkType;
  className?: string;
}

// ─── Dynamic L1 View Loaders ───────────────────────────────────────────────────

// Product & Engineering
const ArchitectureView = dynamic(
  () => import("@/components/l1/product-engineering/views/architecture-view").then((m) => m.ArchitectureView),
  { ssr: false, loading: () => <div className="p-8 text-center text-xs text-muted-foreground">Loading Architecture...</div> }
);
const ProjectsView = dynamic(
  () => import("@/components/l1/product-engineering/views/projects-view").then((m) => m.ProjectsView),
  { ssr: false, loading: () => <div className="p-8 text-center text-xs text-muted-foreground">Loading Projects...</div> }
);
const ProductSprintsView = dynamic(
  () => import("@/components/l1/product-engineering/views/sprints-view").then((m) => m.ProductSprintsView),
  { ssr: false, loading: () => <div className="p-8 text-center text-xs text-muted-foreground">Loading Sprints...</div> }
);
const ProductsView = dynamic(
  () => import("@/components/l1/product-engineering/views/features-view").then((m) => m.ProductsView),
  { ssr: false, loading: () => <div className="p-8 text-center text-xs text-muted-foreground">Loading Features...</div> }
);

// Marketing
const CampaignsView = dynamic(
  () => import("@/components/l1/marketing/views/campaigns-view").then((m) => m.CampaignsView),
  { ssr: false, loading: () => <div className="p-8 text-center text-xs text-muted-foreground">Loading Campaigns...</div> }
);
const ContentLibraryView = dynamic(
  () => import("@/components/l1/marketing/views/content-view").then((m) => m.ContentLibraryView),
  { ssr: false, loading: () => <div className="p-8 text-center text-xs text-muted-foreground">Loading Content Library...</div> }
);
const MarketingEmailView = dynamic(
  () => import("@/components/l1/marketing/views/email-view").then((m) => m.MarketingEmailView),
  { ssr: false, loading: () => <div className="p-8 text-center text-xs text-muted-foreground">Loading Email Studio...</div> }
);
const LeadsView = dynamic(
  () => import("@/components/l1/marketing/views/leads-view").then((m) => m.LeadsView),
  { ssr: false, loading: () => <div className="p-8 text-center text-xs text-muted-foreground">Loading Leads...</div> }
);

// Finance
const FinanceDashboardView = dynamic(
  () => import("@/components/l1/finance/views/dashboard-view").then((m) => m.FinanceDashboardView),
  { ssr: false, loading: () => <div className="p-8 text-center text-xs text-muted-foreground">Loading Finance Dashboard...</div> }
);
const FinanceRevenueView = dynamic(
  () => import("@/components/l1/finance/views/revenue-view").then((m) => m.FinanceRevenueView),
  { ssr: false, loading: () => <div className="p-8 text-center text-xs text-muted-foreground">Loading Revenue...</div> }
);
const FinanceExpensesView = dynamic(
  () => import("@/components/l1/finance/views/expenses-view").then((m) => m.FinanceExpensesView),
  { ssr: false, loading: () => <div className="p-8 text-center text-xs text-muted-foreground">Loading Expenses...</div> }
);
const FinanceInvoicesView = dynamic(
  () => import("@/components/l1/finance/views/invoices-view").then((m) => m.FinanceInvoicesView),
  { ssr: false, loading: () => <div className="p-8 text-center text-xs text-muted-foreground">Loading Invoices...</div> }
);

// RevOps
const RevopsDashboardView = dynamic(
  () => import("@/components/l1/revops/views/dashboard-view").then((m) => m.RevopsDashboardView),
  { ssr: false, loading: () => <div className="p-8 text-center text-xs text-muted-foreground">Loading RevOps Dashboard...</div> }
);
const RevopsPipelineView = dynamic(
  () => import("@/components/l1/revops/views/pipeline-view").then((m) => m.PipelineView),
  { ssr: false, loading: () => <div className="p-8 text-center text-xs text-muted-foreground">Loading Pipeline...</div> }
);
const RevopsDealsView = dynamic(
  () => import("@/components/l1/revops/views/deals-view").then((m) => m.RevopsDealsView),
  { ssr: false, loading: () => <div className="p-8 text-center text-xs text-muted-foreground">Loading Deals...</div> }
);
const RevopsForecastingView = dynamic(
  () => import("@/components/l1/revops/views/forecasting-view").then((m) => m.RevopsForecastingView),
  { ssr: false, loading: () => <div className="p-8 text-center text-xs text-muted-foreground">Loading Forecasting...</div> }
);

// Service
const ServiceDashboardView = dynamic(
  () => import("@/components/l1/service/views/dashboard-view").then((m) => m.ServiceDashboardView),
  { ssr: false, loading: () => <div className="p-8 text-center text-xs text-muted-foreground">Loading Service Dashboard...</div> }
);
const ServicesView = dynamic(
  () => import("@/components/l1/service/views/tickets-view").then((m) => m.ServicesView),
  { ssr: false, loading: () => <div className="p-8 text-center text-xs text-muted-foreground">Loading Tickets...</div> }
);
const ServiceCustomersView = dynamic(
  () => import("@/components/l1/service/views/customers-view").then((m) => m.ServiceCustomersView),
  { ssr: false, loading: () => <div className="p-8 text-center text-xs text-muted-foreground">Loading Customers...</div> }
);
const ServiceSlaDashboardView = dynamic(
  () => import("@/components/l1/service/views/sla-dashboard-view").then((m) => m.ServiceSlaDashboardView),
  { ssr: false, loading: () => <div className="p-8 text-center text-xs text-muted-foreground">Loading SLA Dashboard...</div> }
);

// ─── Domain Configurations ────────────────────────────────────────────────────

interface DomainMeta {
  title: string;
  badge: string;
  icon: React.ComponentType<{ className?: string }>;
  subtabs: string[];
}

const DOMAIN_CONFIG: Record<DomainWorkType, DomainMeta> = {
  "product-engineering": {
    title: "Product & Engineering Work Section",
    badge: "Engineering",
    icon: Code,
    subtabs: ["Architecture", "Projects", "Sprints", "Features"],
  },
  marketing: {
    title: "Marketing Work Section",
    badge: "Growth",
    icon: Megaphone,
    subtabs: ["Campaigns", "Content", "Email", "Leads"],
  },
  finance: {
    title: "Finance & Accounting Work Section",
    badge: "Operations",
    icon: CircleDollarSign,
    subtabs: ["Dashboard", "Revenue", "Expenses", "Invoices"],
  },
  revops: {
    title: "Revenue Operations Work Section",
    badge: "RevOps",
    icon: TrendingUp,
    subtabs: ["Dashboard", "Pipeline", "Deals", "Forecasting"],
  },
  service: {
    title: "Customer Support & Service Work Section",
    badge: "Customer Support",
    icon: Headphones,
    subtabs: ["Dashboard", "Tickets", "Customers", "SLA"],
  },
};

export function DomainWorkShell({ domain, className }: DomainWorkShellProps) {
  const config = DOMAIN_CONFIG[domain] || DOMAIN_CONFIG["product-engineering"];
  const [activeTab, setActiveTab] = useState(config.subtabs[0]);
  const Icon = config.icon;

  return (
    <div className={cn("space-y-6 p-6 max-w-7xl mx-auto w-full", className)} data-testid={`domain-work-${domain}`}>
      {/* ── Header ── */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <div className="size-8 rounded-lg bg-primary/10 flex items-center justify-center text-primary">
              <Icon className="size-4" />
            </div>
            <h1 className="text-xl font-bold tracking-tight text-foreground">
              {config.title}
            </h1>
            <Badge variant="outline" className="text-xs bg-muted/60">
              {config.badge}
            </Badge>
          </div>
          <p className="text-xs text-muted-foreground mt-1">
            Governed domain work views from <code className="text-xs bg-muted px-1 py-0.5 rounded font-mono">apps/web/components/l1/{domain}/views</code>
          </p>
        </div>
      </div>

      {/* ── Subtabs ── */}
      <div className="flex items-center gap-1 border-b border-border/80 pb-2">
        {config.subtabs.map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={cn(
              "px-3 py-1.5 text-xs font-medium rounded-md transition-colors",
              activeTab === tab
                ? "bg-primary/10 text-primary font-semibold"
                : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
            )}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* ── Active View Rendering ── */}
      <div className="w-full bg-card/60 p-4 rounded-xl border border-border/80 shadow-xs">
        {domain === "product-engineering" && (
          <>
            {activeTab === "Architecture" && <ArchitectureView />}
            {activeTab === "Projects" && <ProjectsView />}
            {activeTab === "Sprints" && <ProductSprintsView />}
            {activeTab === "Features" && <ProductsView />}
          </>
        )}

        {domain === "marketing" && (
          <>
            {activeTab === "Campaigns" && <CampaignsView />}
            {activeTab === "Content" && <ContentLibraryView />}
            {activeTab === "Email" && <MarketingEmailView />}
            {activeTab === "Leads" && <LeadsView />}
          </>
        )}

        {domain === "finance" && (
          <>
            {activeTab === "Dashboard" && <FinanceDashboardView />}
            {activeTab === "Revenue" && <FinanceRevenueView />}
            {activeTab === "Expenses" && <FinanceExpensesView />}
            {activeTab === "Invoices" && <FinanceInvoicesView />}
          </>
        )}

        {domain === "revops" && (
          <>
            {activeTab === "Dashboard" && <RevopsDashboardView />}
            {activeTab === "Pipeline" && <RevopsPipelineView />}
            {activeTab === "Deals" && <RevopsDealsView />}
            {activeTab === "Forecasting" && <RevopsForecastingView />}
          </>
        )}

        {domain === "service" && (
          <>
            {activeTab === "Dashboard" && <ServiceDashboardView />}
            {activeTab === "Tickets" && <ServicesView />}
            {activeTab === "Customers" && <ServiceCustomersView />}
            {activeTab === "SLA" && <ServiceSlaDashboardView />}
          </>
        )}
      </div>
    </div>
  );
}
