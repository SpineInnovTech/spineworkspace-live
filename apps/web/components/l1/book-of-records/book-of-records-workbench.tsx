/**
 * Book of Records — L1 dashboard for book-of-records.spineworkspace.com.
 * Canonical records lens: entities, projects, decisions, audit — empty is honest.
 */
"use client";

import { useEffect } from "react";
import { Database, FileText, FolderKanban, GitBranch, ShieldCheck } from "lucide-react";
import { useActiveContext } from "@/components/l1/workbench/active-context-provider";
import { TwinPlacement } from "@/components/l1/workbench/twin-placement";

const SURFACES = [
  { id: "entities", label: "Entities", description: "Canonical Spine entity records", icon: Database },
  { id: "projects", label: "Projects", description: "Authorized project evidence", icon: FolderKanban },
  { id: "decisions", label: "Decisions", description: "Decision records and rationale", icon: GitBranch },
  { id: "audit-trail", label: "Audit trail", description: "Change history and provenance", icon: FileText },
] as const;

export function BookOfRecordsWorkbench() {
  const { publishContext } = useActiveContext();

  useEffect(() => {
    publishContext({
      route: "/workspace/work/book-of-records/dashboard",
      viewId: "dashboard",
      eventType: "view.opened",
      metadata: { workState: "records" },
    });
  }, [publishContext]);

  return (
    <div className="mx-auto w-full max-w-[var(--wb-max-width)] space-y-5 py-1 sm:space-y-6">
      <header>
        <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-iw-gold">
          Book of Records
        </p>
        <h1 className="mt-1 font-iw-serif text-3xl text-foreground sm:text-4xl">
          Canonical records
        </h1>
        <p className="mt-2 max-w-xl text-sm leading-6 text-muted-foreground">
          Governed business records over Spine — projects, decisions, lineage, and audit.
          Counts appear only from authorized projections.
        </p>
      </header>
      <section className="grid gap-3 sm:grid-cols-2">
        {SURFACES.map(({ id, label, description, icon: Icon }) => (
          <a
            key={id}
            href={`/workspace/work/book-of-records/${id}`}
            className="rounded-2xl border border-border bg-white border-[var(--iw-border)]/75 p-4 shadow-[var(--wb-shadow-card)] transition-colors hover:bg-background/70"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <Icon className="h-4 w-4" />
            </span>
            <p className="mt-3 text-sm font-semibold text-foreground">{label}</p>
            <p className="mt-1 text-xs text-muted-foreground">{description}</p>
          </a>
        ))}
      </section>
      <section className="rounded-2xl border border-border bg-white border-[var(--iw-border)]/75 p-5">
        <div className="flex items-start gap-3">
          <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
          <div>
            <p className="text-sm font-semibold text-foreground">Authority posture</p>
            <p className="mt-1 text-sm text-muted-foreground">
              This surface never invents records. Open a view to read the authorized Spine
              slice for that record class.
            </p>
          </div>
        </div>
      </section>
      <TwinPlacement surface="book-of-records" anchor="dashboard" />
    </div>
  );
}
