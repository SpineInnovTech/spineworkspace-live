"use client";

import Link from "next/link";
import { Banner, Panel, Badge, Progress } from "@spineworkspace/design-system/primitives";
import {
  TAM_ESCALATIONS,
  TAM_IMPLEMENTATIONS,
  TAM_ONBOARDING,
} from "@/lib/workbench/tam-fixtures";
import { EvidenceRail, UnifiedLauncher } from "@/components/workbench-framework";

/** TAM workbench shell — mock-validated fixtures; shared Account ID links into Account Success. */
export function TamWorkbench({ profile }: { profile: string }) {
  return (
    <div className="space-y-4">
      <Banner variant="info" title="TAM Workbench — contract pending">
        Requires <code>tam-workbench</code> / <code>tam-onboarding</code> / <code>tam-escalations</code>. Data below is
        mock-validated. Account IDs link to Account Success detail (shared Account ID).
      </Banner>

      <EvidenceRail
        title="TAM evidence separation"
        evidence={[
          {
            id: "TAM-M1",
            source: "fixture",
            type: "onboarding",
            timestamp: "2026-11-18",
            summary: "Onboarding board fixture",
            verified: "mock-validated",
            contractName: "tam-onboarding",
          },
          {
            id: "TAM-M2",
            source: "fixture",
            type: "escalation",
            timestamp: "2026-11-18",
            summary: "Escalation board fixture",
            verified: "mock-validated",
            contractName: "tam-escalations",
          },
          {
            id: "TAM-P1",
            source: "gateway",
            type: "session",
            timestamp: "2026-11-17",
            summary: "Authenticated console session (production path)",
            verified: "production-verified",
          },
        ]}
      />

      <Panel title="Onboarding plans" description={`${TAM_ONBOARDING.length} plans`}>
        <div className="space-y-3">
          {TAM_ONBOARDING.map((plan) => (
            <div key={plan.id} className="space-y-2 rounded-lg border border-border p-3">
              <div className="flex flex-wrap items-center gap-2">
                <Link
                  href={`/customer-success/accounts/${plan.accountId}`}
                  className="font-medium text-primary hover:underline"
                >
                  {plan.accountName}
                </Link>
                <Badge variant="outline">{plan.accountId}</Badge>
                <Badge variant={plan.stage === "blocked" ? "warning" : "info"}>{plan.stage}</Badge>
                <span className="text-sm text-muted-foreground">Owner {plan.owner}</span>
              </div>
              <ul className="space-y-1 text-sm">
                {plan.milestones.map((m) => (
                  <li key={m.id} className="flex flex-wrap gap-2">
                    <Badge variant={m.done ? "success" : "neutral"}>{m.done ? "done" : "open"}</Badge>
                    <span>{m.title}</span>
                    <span className="text-muted-foreground">due {m.due}</span>
                  </li>
                ))}
              </ul>
              {plan.blockers.length > 0 ? (
                <p className="text-sm text-warning-muted-foreground">Blockers: {plan.blockers.join("; ")}</p>
              ) : null}
            </div>
          ))}
        </div>
      </Panel>

      <Panel title="Escalations" description={`${TAM_ESCALATIONS.length} items`}>
        <div className="space-y-2">
          {TAM_ESCALATIONS.map((esc) => (
            <div key={esc.id} className="flex flex-wrap items-center gap-2 rounded-lg border border-border p-3">
              <Badge variant={esc.severity === "p1" ? "destructive" : esc.severity === "p2" ? "warning" : "neutral"}>
                {esc.severity}
              </Badge>
              <Badge variant="outline">{esc.status}</Badge>
              <Link
                href={`/customer-success/accounts/${esc.accountId}`}
                className="font-medium text-primary hover:underline"
              >
                {esc.accountName}
              </Link>
              <span className="min-w-0 flex-1 break-words text-sm">{esc.title}</span>
              <span className="text-xs text-muted-foreground">SLA {esc.slaDueAt}</span>
            </div>
          ))}
        </div>
      </Panel>

      <Panel title="Implementation tracking" description={`${TAM_IMPLEMENTATIONS.length} workstreams`}>
        <div className="space-y-3">
          {TAM_IMPLEMENTATIONS.map((item) => (
            <div key={item.id} className="space-y-2 rounded-lg border border-border p-3">
              <div className="flex flex-wrap items-center gap-2">
                <Link
                  href={`/customer-success/accounts/${item.accountId}`}
                  className="font-medium text-primary hover:underline"
                >
                  {item.accountName}
                </Link>
                <Badge variant="outline">{item.accountId}</Badge>
                <span className="text-sm">{item.workstream}</span>
              </div>
              <Progress value={item.progressPct} aria-label={`${item.accountName} implementation progress`} />
              <p className="text-sm text-muted-foreground">
                {item.progressPct}% · next gate: {item.nextGate}
              </p>
            </div>
          ))}
        </div>
      </Panel>

      <UnifiedLauncher profile={profile} surface="customer-platform" />
    </div>
  );
}
