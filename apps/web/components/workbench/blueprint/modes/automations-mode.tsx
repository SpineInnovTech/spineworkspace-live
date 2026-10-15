"use client";

import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Workflow, Play, ShieldCheck, Clock, Plus, CheckCircle2 } from "lucide-react";

export function AutomationsMode({ className }: { className?: string }) {
  const automations = [
    { id: "a1", name: "Daily Spine Health & Renewal Sync", schedule: "Every morning at 08:00 UTC", status: "Active", route: "Route A (Direct Sync)" },
    { id: "a2", name: "Governed Contract Risk Signal Trigger", schedule: "Event-driven (Webhooks)", status: "Active", route: "Route B (Hermes Governed)" },
    { id: "a3", name: "Twin Context Assembly Rebalancing", schedule: "Every 15 minutes", status: "Active", route: "Continuous DAG" },
    { id: "a4", name: "Cryptographic Receipt Audit Ledger", schedule: "Post-execution", status: "Verified", route: "HMAC Ledger" },
  ];

  return (
    <div className={cn("space-y-6 p-6 max-w-7xl mx-auto w-full", className)} data-testid="automations-mode">
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-border/80">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">
            Governed Automations & Scheduled Workflows
          </h1>
          <p className="text-xs text-muted-foreground mt-0.5">
            Hermes capability execution schedules, event-driven signal watchers, and audit ledger automations
          </p>
        </div>
        <Button size="sm" className="h-8 text-xs gap-1 bg-primary text-primary-foreground">
          <Plus className="size-3" />
          <span>New Automation</span>
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {automations.map((a) => (
          <Card key={a.id} className="p-5 bg-card/60 border-border/80 space-y-3">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <div className="size-9 rounded-lg bg-indigo-500/10 text-indigo-500 flex items-center justify-center">
                  <Workflow className="size-5" />
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-foreground">{a.name}</h3>
                  <span className="text-[11px] text-muted-foreground flex items-center gap-1 mt-0.5">
                    <Clock className="size-3" />
                    <span>{a.schedule}</span>
                  </span>
                </div>
              </div>
              <Badge variant="outline" className="text-[10px] bg-emerald-500/10 text-emerald-600 border-emerald-500/20">
                {a.status}
              </Badge>
            </div>
            <div className="flex items-center justify-between pt-2 border-t border-border/40 text-xs">
              <span className="text-muted-foreground">{a.route}</span>
              <Button size="sm" variant="outline" className="h-6 text-xs gap-1">
                <Play className="size-2.5" />
                <span>Run Now</span>
              </Button>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
