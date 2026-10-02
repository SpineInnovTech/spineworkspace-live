"use client";

// Knowledge Workbench — organizational knowledge base with semantic search,
// playbooks, best practices, and source traceability.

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
}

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

export function KnowledgeWorkbench({ destination: _destination }: { destination: ProjectionDestination }) {
  const [articles] = useState<KnowledgeArticle[]>([]);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<"all" | KnowledgeCategory>("all");

  const filtered = articles.filter((article) => {
    if (filter !== "all" && article.category !== filter) return false;
    if (
      search &&
      !article.title.toLowerCase().includes(search.toLowerCase()) &&
      !article.summary.toLowerCase().includes(search.toLowerCase()) &&
      !article.department.toLowerCase().includes(search.toLowerCase())
    ) {
      return false;
    }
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

  const hasArticles = articles.length > 0;

  return (
    <ProjectionShell
      breadcrumb={["Personal", "Knowledge"]}
      title="Knowledge Base"
      description="Organizational knowledge, playbooks, best practices, and runbooks with source traceability."
      entity="knowledge_article"
      projection="feed"
      activeProjection="feed"
      savedViews={["All", "By department", "Recently updated", "By category"]}
      selected={null}
    >
      <div className="space-y-4">
        <div className="flex items-center gap-1.5 rounded-md border border-border bg-muted/40 px-2.5 py-1.5 max-w-lg">
          <Search className="h-3.5 w-3.5 text-muted-foreground" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search knowledge base..."
            className="flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground"
          />
        </div>

        <div className="flex items-center gap-1 overflow-x-auto">
          {FILTERS.map((item) => (
            <button
              key={item.key}
              onClick={() => setFilter(item.key)}
              className={cn(
                "whitespace-nowrap rounded-md px-2.5 py-1 text-sm transition-colors",
                filter === item.key
                  ? "bg-accent font-medium text-accent-foreground"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground"
              )}
            >
              {item.label}
            </button>
          ))}
        </div>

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

                    <div className="mt-2 flex items-center gap-3 flex-wrap">
                      <span className="text-[10px] text-muted-foreground">{article.department}</span>
                      <span className="text-[10px] text-muted-foreground">
                        Updated {article.updatedAt}
                      </span>
                      <span className="flex items-center gap-1 text-[10px] text-muted-foreground">
                        <Link2 className="h-2.5 w-2.5" />
                        {article.sourceRef}
                      </span>
                      {article.linkedEntities.slice(0, 1).map((entity) => (
                        <span
                          key={entity.id}
                          className="flex items-center gap-1 text-[10px] text-muted-foreground"
                        >
                          <Link2 className="h-2.5 w-2.5" />
                          {entity.name}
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
            <div className="flex flex-col items-center justify-center gap-3 py-16 text-center">
              <GraduationCap className="h-8 w-8 text-muted-foreground/40" />
              <p className="text-sm text-muted-foreground">
                {hasArticles ? "No articles match this view" : "No knowledge articles yet"}
              </p>
              {!hasArticles && (
                <p className="max-w-sm text-xs text-muted-foreground/70">
                  This knowledge surface is not yet connected, so articles will appear here once
                  that source is available.
                </p>
              )}
            </div>
          )}
        </div>
      </div>
    </ProjectionShell>
  );
}
