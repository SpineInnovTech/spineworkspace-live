"use client";

import { MemoryScopeGuide } from "./memory-scope-guide";

// Knowledge Workbench — organizational knowledge base with semantic search,
// playbooks, best practices, and source traceability.
//
// Read path: session BFF → Gateway `get_permitted_memory` (scope=org, category=knowledge) — the
// governed organizational-memory plane. Malformed entries are skipped, never
// cast. A denied read surfaces as "Access denied", not a fake empty list.

import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { ProjectionShell } from "@/components/projections/projection-shell";
import type { ProjectionDestination } from "@/lib/projections";
import {
  useMemorySurface,
  type MemorySurfaceEntry,
  MemorySurfaceState,
} from "@/lib/spine-network/memory-surface";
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

const KNOWLEDGE_CATEGORIES: KnowledgeCategory[] = [
  "playbook",
  "best-practice",
  "runbook",
  "policy",
  "template",
];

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

function toArticle(entry: MemorySurfaceEntry): KnowledgeArticle | null {
  if (typeof entry.value !== "object" || entry.value === null) return null;
  const value = entry.value as Record<string, unknown>;
  if (typeof value.title !== "string" || typeof value.summary !== "string") return null;
  const category = KNOWLEDGE_CATEGORIES.includes(value.category as KnowledgeCategory)
    ? (value.category as KnowledgeCategory)
    : null;
  if (!category) return null;
  const linkedEntities = Array.isArray(value.linkedEntities)
    ? value.linkedEntities.filter(
        (e): e is { id: string; name: string; type: string } =>
          typeof e === "object" &&
          e !== null &&
          typeof (e as { id?: unknown }).id === "string" &&
          typeof (e as { name?: unknown }).name === "string" &&
          typeof (e as { type?: unknown }).type === "string"
      )
    : [];
  return {
    id: entry.id,
    title: value.title,
    category,
    summary: value.summary,
    department: typeof value.department === "string" ? value.department : "Unspecified",
    updatedAt: entry.timestamp,
    sourceRef: entry.source ?? "org memory",
    linkedEntities,
    twinRelevance: typeof value.twinRelevance === "string" ? value.twinRelevance : undefined,
  };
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
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<"all" | KnowledgeCategory>("all");

  const { items: ARTICLES, denied, unavailable } = useMemorySurface<KnowledgeArticle>(
    "org",
    "knowledge",
    toArticle
  );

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
        <MemoryScopeGuide current="organization" />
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
          {denied || unavailable ? (
            <MemorySurfaceState
              denied={denied}
              deniedMessage="You are not permitted to read organizational knowledge."
              unavailableMessage="The knowledge base is temporarily unavailable."
              label="Knowledge"
            />
          ) : (
            <>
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
            </>
          )}
        </div>
      </div>
    </ProjectionShell>
  );
}
