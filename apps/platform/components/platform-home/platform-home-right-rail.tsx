"use client";

import Link from "next/link";
import { Button, Progress } from "@spineworkspace/design-system/primitives";
import { approvalQueue, governanceAlerts, platformHealth, quickStart } from "./platform-home-fixture";

const riskClass = {
  high: "bg-destructive/15 text-destructive",
  medium: "bg-warning/15 text-warning",
} as const;

/** Inspector rail for S026 — approvals, health, alerts, quick actions. */
export function PlatformHomeRightRail({ className = "" }: { className?: string }) {
  const modelBudget = platformHealth.find((row) => row.budget)?.budget ?? "0";

  return (
    <aside
      aria-label="Platform inspector"
      className={`border-border bg-card ${className}`}
    >
      <div className="sticky top-0 flex max-h-[calc(100dvh-3rem)] flex-col gap-4 overflow-y-auto p-4">
        <section aria-labelledby="ph-approvals">
          <h2 id="ph-approvals" className="mb-2 text-sm font-semibold text-foreground">
            Awaiting your approval
          </h2>
          <ul className="space-y-3">
            {approvalQueue.map((item) => (
              <li key={item.id} className="rounded-lg border border-border bg-background p-3">
                <span
                  className={`mb-2 inline-flex rounded-full px-2 py-0.5 text-[11px] font-semibold ${riskClass[item.risk]}`}
                >
                  {item.risk === "high" ? "High risk" : "Medium"}
                </span>
                <p className="text-sm leading-snug text-foreground">{item.title}</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  <Button type="button" size="sm" variant="default">
                    Approve
                  </Button>
                  <Button type="button" size="sm" variant="outline">
                    Review context
                  </Button>
                  <Button type="button" size="sm" variant="ghost">
                    Deny
                  </Button>
                </div>
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="ph-health">
          <h2 id="ph-health" className="mb-2 text-sm font-semibold text-foreground">
            Platform health
          </h2>
          <ul className="space-y-2 text-sm">
            {platformHealth.map((row) => (
              <li key={row.name} className="flex flex-col gap-0.5 border-b border-border pb-2 last:border-0">
                <span className="font-medium text-foreground">{row.name}</span>
                <span className="text-xs text-muted-foreground">
                  {row.uptime} uptime · {row.latency}
                </span>
              </li>
            ))}
          </ul>
          <div className="mt-3 space-y-1">
            <div className="flex justify-between text-xs text-muted-foreground">
              <span>Model token budget</span>
              <span>{modelBudget}</span>
            </div>
            <Progress value={68} aria-label="Model token budget used" className="h-2" />
          </div>
        </section>

        <section aria-labelledby="ph-alerts">
          <h2 id="ph-alerts" className="mb-2 text-sm font-semibold text-foreground">
            Governance alerts
          </h2>
          <ul className="space-y-2 text-sm">
            {governanceAlerts.map((alert) => (
              <li
                key={alert.id}
                className={`rounded-md border px-3 py-2 ${
                  alert.tone === "destructive"
                    ? "border-destructive/30 bg-destructive/5"
                    : "border-warning/30 bg-warning/5"
                }`}
              >
                {alert.title}
              </li>
            ))}
          </ul>
        </section>

        <section
          aria-labelledby="ph-quick"
          className="rounded-lg bg-[var(--iw-navy)] p-4 text-[var(--iw-text-inverse)]"
        >
          <h2 id="ph-quick" className="mb-2 text-sm font-semibold">
            Quick start
          </h2>
          <ul className="space-y-2 text-sm">
            {quickStart.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className="text-primary underline-offset-2 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </aside>
  );
}