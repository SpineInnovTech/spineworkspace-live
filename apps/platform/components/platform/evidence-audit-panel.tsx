"use client";

import {
  EmptyState,
  EventItem,
  EventTimeline,
  EvidenceList,
  EvidenceRef,
  TwinVerificationReceipt,
} from "@spineworkspace/design-system/primitives";

export interface EvidenceItem {
  id: string;
  label: string;
  source: string;
  timestamp: string;
  href?: string;
}

export interface AuditEntry {
  id: string;
  actor: string;
  action: string;
  timestamp: string;
  detail?: string;
}

interface EvidenceAndAuditPanelProps {
  evidence?: EvidenceItem[];
  audit?: AuditEntry[];
  receiptId?: string;
}

export function EvidenceAndAuditPanel({ evidence, audit, receiptId }: EvidenceAndAuditPanelProps) {
  if (!evidence?.length && !audit?.length && !receiptId) {
    return (
      <EmptyState
        title="No provenance available"
        description="No evidence or audit entries are attached to this record."
      />
    );
  }

  return (
    <div className="flex flex-col gap-6">
      {evidence?.length ? (
        <section aria-labelledby="evidence-sources-heading" className="flex flex-col gap-2">
          <h3 id="evidence-sources-heading" className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Evidence & sources
          </h3>
          <EvidenceList>
            {evidence.map((item) => (
              <EvidenceRef key={item.id} source={item.source} timestamp={item.timestamp}>
                {item.href ? (
                  <a href={item.href} className="font-medium text-primary hover:underline">
                    {item.label}
                  </a>
                ) : (
                  <span className="font-medium text-foreground">{item.label}</span>
                )}
              </EvidenceRef>
            ))}
          </EvidenceList>
        </section>
      ) : null}

      {audit?.length ? (
        <section aria-labelledby="audit-trail-heading" className="flex flex-col gap-2">
          <h3 id="audit-trail-heading" className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Audit trail
          </h3>
          <EventTimeline>
            {audit.map((entry) => (
              <EventItem
                key={entry.id}
                title={`${entry.actor} ${entry.action}`}
                timestamp={entry.timestamp}
                source="Audit"
              >
                {entry.detail}
              </EventItem>
            ))}
          </EventTimeline>
        </section>
      ) : null}

      {receiptId ? (
        <TwinVerificationReceipt
          action="Governed execution"
          state="verified"
          receiptId={receiptId}
        />
      ) : null}
    </div>
  );
}
