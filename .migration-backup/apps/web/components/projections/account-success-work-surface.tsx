"use client";

import { useMemo, useState, type ComponentType } from "react";

import type { ResolvedProjectionProfile, ResolvedWorkView } from "@spineworkspace/workbench-config";

import { canvasNodesFromPayload } from "@/components/projections/canvas-nodes-from-payload";
import type { AuthorizedProjectionPayload } from "@/components/projections/domain-view-shell";
import { ProjectionDataProvider } from "@/lib/hooks/use-hydrate-projection";

/**
 * Customer Success Work is two surfaces at once.
 * Dashboard: structured Flow A records, edited only when the role can write.
 * Canvas: the page. Structured references, the person's notes, and Twin drafts.
 * A draft stays on the page until Triage and an approval make it a record.
 */
export function AccountSuccessWorkSurface({
  profile,
  view,
  authorizedPayload,
  authorityKey,
  L1View,
  payloadMatches,
}: {
  profile: ResolvedProjectionProfile;
  view: ResolvedWorkView;
  authorizedPayload: AuthorizedProjectionPayload;
  authorityKey: string;
  L1View: ComponentType | undefined;
  payloadMatches: boolean;
}) {
  const canWrite = profile.capabilities.some((capability) => capability.endsWith(".write"));
  const records = useMemo(
    () => canvasNodesFromPayload(authorizedPayload, { entityHint: view.entity, limit: 12 }),
    [authorizedPayload, view.entity]
  );
  const drafts = authorizedPayload.workbench?.twinContext?.recent_proposals ?? [];
  const [notes, setNotes] = useState("");

  return (
    <div
      data-testid="account-success-work"
      className="grid min-h-[520px] gap-0 lg:grid-cols-2"
    >
      <section aria-label="Dashboard" className="min-h-0 border-border lg:border-r">
        <header className="border-b border-border px-6 py-4">
          <h2 className="text-lg font-semibold tracking-tight">Dashboard</h2>
          <p className="mt-1 max-w-xl text-sm text-muted-foreground">
            Structured records for {view.label}.{" "}
            {canWrite
              ? "This role can propose changes to them."
              : "This role can read them."}
          </p>
        </header>
        {!payloadMatches ? (
          <p role="status" aria-label="Authorized projection unavailable" className="px-6 py-8 text-sm text-muted-foreground">
            The selected route and authorized projection payload do not match.
          </p>
        ) : L1View ? (
          <ProjectionDataProvider
            key={authorityKey}
            payload={authorizedPayload}
            projectionId={profile.projectionId}
            isGatewayConfigured
          >
            <div data-testid="l1-domain-view" className="min-h-0">
              <L1View />
            </div>
          </ProjectionDataProvider>
        ) : (
          <p role="status" aria-label="Domain view unavailable" className="px-6 py-8 text-sm text-muted-foreground">
            {view.label} is not a registered domain view for {profile.projectionId}.
          </p>
        )}
      </section>

      <section aria-label="Canvas" className="flex min-h-0 flex-col gap-4 px-6 py-4">
        <header>
          <h2 className="text-lg font-semibold tracking-tight">Canvas</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Notes and Twin drafts sit beside the records. A draft stays on this page until Triage and an approval make it a dashboard row.
          </p>
        </header>

        <div>
          <h3 className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Records on this page</h3>
          {records.length === 0 ? (
            <p className="mt-2 text-sm text-muted-foreground" data-testid="canvas-record-count">
              No structured records on this page yet.
            </p>
          ) : (
            <ul className="mt-2 divide-y divide-border border-y border-border" data-testid="canvas-record-count">
              {records.map((record) => (
                <li key={record.id} className="flex items-baseline justify-between gap-3 py-2 text-sm">
                  <span>{record.title}</span>
                  <span className="font-mono text-[10px] uppercase tracking-wide text-muted-foreground">{record.type}</span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <label className="flex flex-col gap-2 text-sm">
          <span className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Page notes</span>
          <textarea
            value={notes}
            onChange={(event) => setNotes(event.target.value)}
            aria-label="Page notes"
            rows={5}
            placeholder="Sketch, meeting notes, or a file summary. This page does not write the dashboard."
            className="w-full resize-y rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground"
          />
        </label>

        <div>
          <h3 className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Twin drafts</h3>
          {drafts.length === 0 ? (
            <p className="mt-2 text-sm text-muted-foreground">No Twin draft on this page.</p>
          ) : (
            <ul className="mt-2 space-y-2">
              {drafts.map((draft) => (
                <li key={draft.id} className="rounded-md border border-border px-3 py-2 text-sm">
                  <p className="font-medium">{draft.title}</p>
                  <p className="mt-1 text-muted-foreground">{draft.description}</p>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>
    </div>
  );
}
