"use client";

// Entity Context Panel — renders the Twin's assembled context for a work item.
// Shows evidence, uncertainty, and governed actions from the ActiveContextBundle.
// Part of the self-organizing loop: Twin assembles → this panel surfaces → user acts.

import { useEffect, useRef, type ElementRef } from "react";
import { Button } from "@/components/ui/button";
import type { ContextualTwinInvocation } from "@/components/context-actions/context-action-slot";

interface EntityContextPanelProps {
  invocation: ContextualTwinInvocation;
  onClose: () => void;
}

function MissingValue() {
  return <span className="text-muted-foreground">Not supplied</span>;
}

export function EntityContextPanel({ invocation, onClose }: EntityContextPanelProps) {
  const dialogRef = useRef<ElementRef<"aside">>(null);
  const { contextBundle } = invocation;
  const evidence = contextBundle?.evidence.items ?? [];
  const uncertainty = contextBundle?.uncertainty.items ?? [];

  useEffect(() => {
    dialogRef.current?.focus();
  }, []);

  return (
    <aside
      ref={dialogRef}
      role="dialog"
      aria-modal="false"
      aria-label={`Twin context for ${invocation.owner.label}`}
      tabIndex={-1}
      onKeyDown={(event) => {
        if (event.key === "Escape") {
          event.preventDefault();
          onClose();
        }
      }}
      className="w-full border-l bg-card p-4 lg:w-96"
    >
      <div className="flex items-start justify-between gap-4 border-b pb-3">
        <div>
          <p className="font-semibold">Twin context</p>
          <p className="text-sm text-muted-foreground">{invocation.owner.label}</p>
        </div>
        <Button type="button" size="sm" variant="ghost" onClick={onClose}>
          <span className="sr-only">Close Twin context</span>
          <span aria-hidden="true">Close</span>
        </Button>
      </div>

      <dl className="space-y-4 py-4 text-sm">
        <div>
          <dt className="font-medium">Provenance</dt>
          <dd className="mt-1 space-y-1">
            {invocation.provenance?.length ? (
              invocation.provenance.map((item) => (
                <div key={`${item.sourceRef}-${item.observedAt ?? "unknown"}`}>
                  <span>{item.sourceRef}</span>
                  {item.observedAt && (
                    <span className="ml-2 text-muted-foreground">{item.observedAt}</span>
                  )}
                  {item.confidence !== undefined && (
                    <span className="ml-2 text-muted-foreground">
                      Confidence {Math.round(item.confidence * 100)}%
                    </span>
                  )}
                </div>
              ))
            ) : (
              <MissingValue />
            )}
          </dd>
        </div>

        <div>
          <dt className="font-medium">Freshness</dt>
          <dd className="mt-1">{contextBundle?.freshness.status ?? <MissingValue />}</dd>
        </div>

        <div>
          <dt className="font-medium">Uncertainty</dt>
          <dd className="mt-1 space-y-1">
            {uncertainty.length ? (
              uncertainty.map((item) => <p key={item.code}>{item.summary}</p>)
            ) : (
              <MissingValue />
            )}
          </dd>
        </div>

        <div>
          <dt className="font-medium">Evidence</dt>
          <dd className="mt-1 space-y-1">
            {evidence.length ? (
              evidence.map((item) => <p key={item.evidenceId}>{item.summary ?? item.sourceRef}</p>)
            ) : (
              <MissingValue />
            )}
          </dd>
        </div>

        <div>
          <dt className="font-medium">Capability route</dt>
          <dd className="mt-1">{invocation.capabilityRoute ?? <MissingValue />}</dd>
        </div>

        <div>
          <dt className="font-medium">Risk</dt>
          <dd className="mt-1">{invocation.risk ?? <MissingValue />}</dd>
        </div>

        <div>
          <dt className="font-medium">Approval state</dt>
          <dd className="mt-1">{invocation.approvalState ?? <MissingValue />}</dd>
        </div>
      </dl>
    </aside>
  );
}
