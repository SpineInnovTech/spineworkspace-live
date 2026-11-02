"use client";

import { BookOpen, FileText, Search } from "lucide-react";

const items = [
  { title: "Operating context", kind: "Workspace memory", updated: "Available from Continuity" },
  { title: "Connected system notes", kind: "Integration context", updated: "Synced through Spine" },
  { title: "Decision history", kind: "Governance record", updated: "Captured after approval" },
];

export function KnowledgeHub() {
  return (
    <div className="h-full overflow-y-auto p-6">
      <div className="mx-auto max-w-5xl space-y-6">
        <header>
          <div className="mb-2 flex items-center gap-2 text-primary">
            <BookOpen className="h-5 w-5" />
            <span className="text-xs font-medium uppercase tracking-[0.18em]">Continuity</span>
          </div>
          <h1 className="text-2xl font-semibold tracking-tight">Knowledge Hub</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Search the context that informs work without replacing the Spine source of truth.
          </p>
        </header>

        <label className="flex items-center gap-2 rounded-xl border border-border bg-white border-[var(--iw-border)] px-4 py-3">
          <Search className="h-4 w-4 text-muted-foreground" />
          <input
            aria-label="Search knowledge"
            placeholder="Search work context"
            className="w-full bg-transparent text-sm outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          />
        </label>

        <div className="grid gap-3">
          {items.map((item) => (
            <article key={item.title} className="rounded-xl border border-border bg-white border-[var(--iw-border)] p-4">
              <div className="flex items-start gap-3">
                <div className="rounded-lg bg-muted p-2">
                  <FileText className="h-4 w-4 text-muted-foreground" />
                </div>
                <div>
                  <h2 className="text-sm font-medium">{item.title}</h2>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {item.kind} · {item.updated}
                  </p>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </div>
  );
}
