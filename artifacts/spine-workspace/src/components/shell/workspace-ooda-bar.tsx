"use client";

// Workspace OODA Bar — the sticky bottom action bar that surfaces the four
// OODA controls (Observe = Store in Spine, Orient = Ask your Twin, Decide =
// Assign your Twin, Act = Approve Twin's Action) at the shell level.
//
// The shell-level bar renders controls that are enabled by the projection
// profile's interactionPolicy.controls. Per-entity decisions still happen
// inside domain views via useContextActions + ContextActionSlot.
//
// This bar is a shell-level affordance — it opens the AI Workbench or
// signals intent. Actual execution flows through the governed capability
// path (Intent → Twin Proposal → Capability Resolution → Policy Check →
// Execution → Reconciliation → Spine Update).

import { Database, MessageCircle, UserPlus, CheckCircle } from "lucide-react";
import type { InteractionControl } from "@spineworkspace/workbench-config";
import { useTwin } from "@/lib/twin-context";
import { Button } from "@/components/ui/button";

const CONTROL_META: Record<
  InteractionControl["id"],
  { icon: typeof Database; label: string; ooda: string }
> = {
  "store-in-spine": { icon: Database, label: "Store in Spine", ooda: "Observe" },
  "ask-twin": { icon: MessageCircle, label: "Ask your Twin", ooda: "Orient" },
  "assign-twin": { icon: UserPlus, label: "Assign your Twin", ooda: "Decide" },
  "approve-twin-action": { icon: CheckCircle, label: "Approve Twin's Action", ooda: "Act" },
};

export function WorkspaceOODABar() {
  const twin = useTwin();

  if (twin.controls.length === 0) return null;

  const controls = twin.controls;

  return (
    <div
      data-testid="workspace-ooda-bar"
      className="flex items-center gap-2 border-t border-border bg-card/80 backdrop-blur-sm px-4 py-2"
    >
      <span className="text-[10px] font-medium uppercase tracking-wide text-muted-foreground hidden sm:inline">
        OODA
      </span>
      <div className="flex flex-1 items-center gap-1.5 overflow-x-auto">
        {controls.map((control) => {
          const meta = CONTROL_META[control.id];
          if (!meta) return null;
          const Icon = meta.icon;
          return (
            <Button
              key={control.id}
              type="button"
              size="sm"
              variant="outline"
              aria-label={meta.label}
              className="gap-1.5 text-xs whitespace-nowrap"
              onClick={() => {
                if (control.id === "ask-twin" || control.id === "assign-twin") {
                  twin.onOpen?.();
                }
              }}
            >
              <Icon aria-hidden="true" className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">{meta.label}</span>
              <span className="sm:hidden" aria-hidden="true">
                {meta.ooda}
              </span>
            </Button>
          );
        })}
      </div>
    </div>
  );
}
