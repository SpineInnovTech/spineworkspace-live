/**
 * Book of Records — projects / entities / decisions / audit-trail views.
 * Projects wraps the donor adapter with an honest empty authorized payload
 * until DomainViewShell hydrates live Spine entities for this host.
 */
"use client";

import { useEffect, useState } from "react";
import { Database, FileText, FolderKanban, GitBranch } from "lucide-react";
import { BookOfRecordsProjectsAdapter } from "@/components/domain-views/book-of-records/projects-adapter";
import type { AuthorizedWorkbenchProvenance } from "@/components/projections/domain-view-shell";
import { useActiveContext } from "@/components/l1/workbench/active-context-provider";
import { TwinPlacement } from "@/components/l1/workbench/twin-placement";

const EMPTY_PROVENANCE: AuthorizedWorkbenchProvenance = {
  spine_read_at: new Date(0).toISOString(),
  knowledge_read_at: new Date(0).toISOString(),
  signals_read_at: new Date(0).toISOString(),
  composed_at: new Date(0).toISOString(),
  projection_version: "0",
  source_tenants: [],
  entity_counts: {},
  signal_counts: {},
  knowledge_topics: 0,
  compose_duration_ms: 0,
  cache_hits: [],
  cache_misses: ["book-of-records.projects"],
};

function RecordsEmpty({
  title,
  body,
  icon: Icon,
}: {
  title: string;
  body: string;
  icon: typeof Database;
}) {
  return (
    <div className="flex min-h-48 flex-col items-center justify-center gap-2 rounded-2xl border border-border bg-white border-[var(--iw-border)]/75 p-6 text-center">
      <Icon className="h-5 w-5 text-muted-foreground" />
      <p className="text-sm font-semibold">{title}</p>
      <p className="max-w-md text-sm text-muted-foreground">{body}</p>
    </div>
  );
}

export function BookOfRecordsProjectsView() {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const { publishContext } = useActiveContext();

  useEffect(() => {
    publishContext({
      route: "/workspace/work/book-of-records/projects",
      viewId: "projects",
      eventType: "view.opened",
      metadata: { workState: "projects" },
    });
  }, [publishContext]);

  return (
    <div className="mx-auto w-full max-w-[var(--wb-max-width)] space-y-5 py-1 sm:space-y-6">
      <header>
        <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-iw-gold">
          Projects
        </p>
        <h1 className="mt-1 font-iw-serif text-3xl text-foreground">Project evidence</h1>
        <p className="mt-2 max-w-xl text-sm text-muted-foreground">
          Authorized project records only — progress is never invented.
        </p>
      </header>
      <BookOfRecordsProjectsAdapter
        entities={[]}
        signals={[]}
        provenance={EMPTY_PROVENANCE}
        selectedId={selectedId}
        onSelect={setSelectedId}
        now={new Date()}
      />
      <TwinPlacement surface="book-of-records" anchor="projects" />
    </div>
  );
}

export function BookOfRecordsEntitiesView() {
  const { publishContext } = useActiveContext();
  useEffect(() => {
    publishContext({
      route: "/workspace/work/book-of-records/entities",
      viewId: "entities",
      eventType: "view.opened",
      metadata: { workState: "entities" },
    });
  }, [publishContext]);

  return (
    <div className="mx-auto w-full max-w-[var(--wb-max-width)] space-y-5 py-1 sm:space-y-6">
      <header>
        <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-iw-gold">
          Entities
        </p>
        <h1 className="mt-1 font-iw-serif text-3xl text-foreground">Canonical entities</h1>
      </header>
      <RecordsEmpty
        icon={Database}
        title="No authorized entities in this slice"
        body="Entity rows appear when Spine returns a tenant-scoped entity projection for Book of Records."
      />
      <TwinPlacement surface="book-of-records" anchor="entities" />
    </div>
  );
}

export function BookOfRecordsDecisionsView() {
  const { publishContext } = useActiveContext();
  useEffect(() => {
    publishContext({
      route: "/workspace/work/book-of-records/decisions",
      viewId: "decisions",
      eventType: "view.opened",
      metadata: { workState: "decisions" },
    });
  }, [publishContext]);

  return (
    <div className="mx-auto w-full max-w-[var(--wb-max-width)] space-y-5 py-1 sm:space-y-6">
      <header>
        <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-iw-gold">
          Decisions
        </p>
        <h1 className="mt-1 font-iw-serif text-3xl text-foreground">Decision records</h1>
      </header>
      <RecordsEmpty
        icon={GitBranch}
        title="No decision records in this slice"
        body="Decisions land here after governed promotion into organizational memory / Spine."
      />
      <TwinPlacement surface="book-of-records" anchor="decisions" />
    </div>
  );
}

export function BookOfRecordsAuditTrailView() {
  const { publishContext } = useActiveContext();
  useEffect(() => {
    publishContext({
      route: "/workspace/work/book-of-records/audit-trail",
      viewId: "audit-trail",
      eventType: "view.opened",
      metadata: { workState: "audit-trail" },
    });
  }, [publishContext]);

  return (
    <div className="mx-auto w-full max-w-[var(--wb-max-width)] space-y-5 py-1 sm:space-y-6">
      <header>
        <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-iw-gold">
          Audit
        </p>
        <h1 className="mt-1 font-iw-serif text-3xl text-foreground">Audit trail</h1>
      </header>
      <RecordsEmpty
        icon={FileText}
        title="No audit events in this slice"
        body="Provenance events appear when the audit projection returns tenant-scoped history."
      />
      <div className="flex items-center gap-2 text-xs text-muted-foreground">
        <FolderKanban className="h-3.5 w-3.5" />
        Linked project evidence stays under Projects.
      </div>
      <TwinPlacement surface="book-of-records" anchor="audit-trail" />
    </div>
  );
}
