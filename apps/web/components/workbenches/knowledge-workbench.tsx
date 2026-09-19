"use client";

// Knowledge Workbench — organizational knowledge base with semantic search,
// playbooks, best practices, and source traceability.
//
// FIXTURE DATA — represents what the Spine knowledge plane would return.

import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { ProjectionShell } from "@/components/projections/projection-shell";
import type { ProjectionDestination } from "@/lib/projections";
import {
  BookOpen,
  Search,
  Link2,
  ArrowRight,
  FileText,
  Lightbulb,
  Shield,
  Wrench,
  GraduationCap,
  Sparkles,
} from "lucide-react";

type KnowledgeCategory = "playbook" | "best-practice" | "runbook" | "policy" | "template";

interface KnowledgeArticle {
  id: string;
  title: string;
  category: KnowledgeCategory;
  summary: string;
  department: string;
  updatedAt: string;
  sourceRef: string;
  linkedEntities: { id: string; name: string; type: string }[];
  twinRelevance?: string;
}

const ARTICLES: KnowledgeArticle[] = [
  {
    id: "KB-001",
    title: "Renewal Risk Playbook — CSM Intervention",
    category: "playbook",
    summary:
      "Step-by-step process for identifying and intervening on at-risk renewals. Usage drop thresholds, health score triggers, escalation paths, and exec sponsorship triggers.",
    department: "Customer Success",
    updatedAt: "2 days ago",
    sourceRef: "cs/renewal-playbook-v4",
    linkedEntities: [
      { id: "ACC-309", name: "CloudMatrix Inc", type: "Account" },
      { id: "DEA-903", name: "Renewal $210k", type: "Deal" },
    ],
    twinRelevance: "Matches current CloudMatrix churn pattern (usage down 34%, health 51)",
  },
  {
    id: "KB-002",
    title: "CFO Business Case Template — Enterprise SaaS",
    category: "template",
    summary:
      "Financial justification template for CFO-level deal conversations. ROI calculation, TCO comparison, payback period, and phased rollout modeling.",
    department: "Revenue Operations",
    updatedAt: "1 week ago",
    sourceRef: "revops/cfo-business-case-v2",
    linkedEntities: [{ id: "DEA-771", name: "Bravo Industries $180k", type: "Deal" }],
    twinRelevance: "Recommended for Bravo Industries CFO pushback scenario",
  },
  {
    id: "KB-003",
    title: "SAML SSO Troubleshooting Guide",
    category: "runbook",
    summary:
      "Common SAML SSO configuration issues and resolution steps. Subdomain-specific endpoint 403 errors, certificate validation, and IdP configuration verification.",
    department: "Engineering",
    updatedAt: "3 days ago",
    sourceRef: "eng/saml-sso-runbook-v3",
    linkedEntities: [{ id: "ACC-104", name: "Vertex Systems", type: "Account" }],
    twinRelevance: "Direct match for Vertex Systems week 3 onboarding blocker",
  },
  {
    id: "KB-004",
    title: "Tier Promotion Best Practices — Dedicated CSM Capacity",
    category: "best-practice",
    summary:
      "Guidelines for evaluating CSM bandwidth before promoting accounts to Tier 1. Capacity formulas, QBR scheduling constraints, and SLA commitment thresholds.",
    department: "Customer Success",
    updatedAt: "5 days ago",
    sourceRef: "cs/tier-promotion-bp-v2",
    linkedEntities: [{ id: "ACC-517", name: "Meridian Financial", type: "Account" }],
    twinRelevance: "Relevant to Meridian Tier 1 promotion approval pending",
  },
  {
    id: "KB-005",
    title: "Data Residency Compliance Policy — EU Hosting",
    category: "policy",
    summary:
      "Standard data residency clauses for EU customers. Section 8.3 compliance requirements, hosting confirmation process, and legal sign-off workflow.",
    department: "Legal",
    updatedAt: "1 month ago",
    sourceRef: "legal/eu-data-residency-v1",
    linkedEntities: [{ id: "ACC-555", name: "Pinnacle Group", type: "Account" }],
    twinRelevance: "Needed for Pinnacle Group contract redlines Section 8.3",
  },
  {
    id: "KB-006",
    title: "Partnership Intake Process — Strategic Alliances",
    category: "playbook",
    summary:
      "Qualification criteria and intake workflow for strategic partnership requests. Co-marketing, joint GTM, and integration partnership evaluation framework.",
    department: "Business Development",
    updatedAt: "2 weeks ago",
    sourceRef: "bd/partnership-intake-v1",
    linkedEntities: [{ id: "ACC-288", name: "Nexus Dynamics", type: "Account" }],
    twinRelevance: "Matches Nexus Dynamics CEO partnership request",
  },
];

const CATEGORY_META: Record<
  KnowledgeCategory,
  { icon: typeof BookOpen; label: string; color: string }
> = {
  playbook: { icon: BookOpen, label: "Playbook", color: "text-blue-400" },
  "best-practice": { icon: Lightbulb, label: "Best Practice", color: "text-amber-400" },
  runbook: { icon: Wrench, label: "Runbook", color: "text-orange-400" },
  policy: { icon: Shield, label: "Policy", color: "text-violet-400" },
  template: { icon: FileText, label: "Template", color: "text-emerald-400" },
};

export function KnowledgeWorkbench({ destination }: { destination: ProjectionDestination }) {
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<"all" | KnowledgeCategory>("all");

  const filtered = ARTICLES.filter((a) => {
    if (filter !== "all" && a.category !== filter) return false;
    if (
      search &&
      !a.title.toLowerCase().includes(search.toLowerCase()) &&
      !a.summary.toLowerCase().includes(search.toLowerCase()) &&
      !a.department.toLowerCase().includes(search.toLowerCase())
    )
      return false;
    return true;
  });

  const FILTERS: { key: typeof filter; label: string }[] = [
    { key: "all", label: "All" },
    { key: "playbook", label: "Playbooks" },
    { key: "best-practice", label: "Best Practices" },
    { key: "runbook", label: "Runbooks" },
    { key: "policy", label: "Policies" },
    { key: "template", label: "Templates" },
  ];

  return (
    <ProjectionShell
      breadcrumb={["Personal", "Knowledge"]}
      title="Knowledge Base"
      description="Organizational knowledge, playbooks, best practices, and runbooks with source traceability."
      entity="knowledge_article"
      projection="feed"
      activeProjection="feed"
      savedViews={["All", "By department", "Recently updated", "Twin-recommended"]}
      selected={null}
    >
      <div className="space-y-4">
        {/* Search */}
        <div className="flex items-center gap-1.5 rounded-md border border-border bg-muted/40 px-2.5 py-1.5 max-w-lg">
          <Search className="h-3.5 w-3.5 text-muted-foreground" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search knowledge base..."
            className="flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground"
          />
          <Sparkles className="h-3.5 w-3.5 text-primary" />
        </div>

        {/* Filter bar */}
        <div className="flex items-center gap-1 overflow-x-auto">
          {FILTERS.map((f) => (
            <button
              key={f.key}
              onClick={() => setFilter(f.key)}
              className={cn(
                "whitespace-nowrap rounded-md px-2.5 py-1 text-sm transition-colors",
                filter === f.key
                  ? "bg-accent font-medium text-accent-foreground"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground"
              )}
            >
              {f.label}
            </button>
          ))}
        </div>

        {/* Articles */}
        <div className="space-y-2">
          {filtered.map((article) => {
            const meta = CATEGORY_META[article.category];
            const Icon = meta.icon;
            return (
              <div
                key={article.id}
                className="rounded-lg border border-border bg-card p-4 hover:border-primary/30 transition-colors cursor-pointer"
              >
                <div className="flex items-start gap-3">
                  <div className={cn("mt-0.5 flex-shrink-0", meta.color)}>
                    <Icon className="h-5 w-5" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="text-sm font-medium text-foreground">{article.title}</h3>
                      <Badge variant="outline" className="px-1.5 py-0 text-[10px] flex-shrink-0">
                        {meta.label}
                      </Badge>
                    </div>
                    <p className="mt-1 text-xs text-muted-foreground leading-relaxed">
                      {article.summary}
                    </p>

                    {article.twinRelevance && (
                      <div className="mt-2 flex items-start gap-1.5 rounded-md border border-primary/20 bg-primary/5 px-2 py-1.5">
                        <Sparkles className="h-3 w-3 text-primary flex-shrink-0 mt-0.5" />
                        <p className="text-[11px] text-primary">{article.twinRelevance}</p>
                      </div>
                    )}

                    <div className="mt-2 flex items-center gap-3 flex-wrap">
                      <span className="text-[10px] text-muted-foreground">
                        {article.department}
                      </span>
                      <span className="text-[10px] text-muted-foreground">
                        Updated {article.updatedAt}
                      </span>
                      <span className="flex items-center gap-1 text-[10px] text-muted-foreground">
                        <Link2 className="h-2.5 w-2.5" />
                        {article.sourceRef}
                      </span>
                      {article.linkedEntities.slice(0, 1).map((ent) => (
                        <span
                          key={ent.id}
                          className="flex items-center gap-1 text-[10px] text-muted-foreground"
                        >
                          <Link2 className="h-2.5 w-2.5" />
                          {ent.name}
                        </span>
                      ))}
                    </div>
                  </div>
                  <ArrowRight className="h-4 w-4 flex-shrink-0 text-muted-foreground/40" />
                </div>
              </div>
            );
          })}

          {filtered.length === 0 && (
            <div className="flex flex-col items-center justify-center gap-3 py-16">
              <GraduationCap className="h-8 w-8 text-muted-foreground/40" />
              <p className="text-sm text-muted-foreground">No articles found</p>
            </div>
          )}
        </div>
      </div>
    </ProjectionShell>
  );
}
