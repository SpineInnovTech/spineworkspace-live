"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Check, Database, MessageCircleQuestion, ShieldCheck, UserCog } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface TwinActionBarProps {
  entityLabel: string;
  hasPendingApproval?: boolean;
  onAsk?: () => void;
  className?: string;
}

/**
 * The canonical Twin interaction surface — four bounded actions, never a
 * free-text chat box. Twin already has context from the Spine; the user
 * never re-explains anything to it.
 */
export function TwinActionBar({ entityLabel, hasPendingApproval = false, onAsk, className }: TwinActionBarProps) {
  const [stored, setStored] = useState(false);
  const [assigned, setAssigned] = useState(false);
  const [approved, setApproved] = useState(false);

  function handleStore() {
    setStored(true);
    toast.success(`${entityLabel} stored in Spine`, { description: "Canonical memory updated." });
  }

  function handleAsk() {
    onAsk?.();
    toast.message("Twin", { description: `Reasoning about ${entityLabel} from Spine context — no input needed.` });
  }

  function handleAssign() {
    setAssigned(true);
    toast.success(`Twin assigned to ${entityLabel}`, { description: "Bounded work will route through Governance before it executes." });
  }

  function handleApprove() {
    setApproved(true);
    toast.success("Twin's action approved", { description: "Execution will proceed through the governed capability boundary." });
  }

  return (
    <div className={cn("grid grid-cols-2 gap-1.5 sm:grid-cols-4", className)}>
      <Button size="sm" variant={stored ? "secondary" : "outline"} className="gap-1.5" onClick={handleStore}>
        {stored ? <Check className="size-3.5" /> : <Database className="size-3.5" />}
        Store in Spine
      </Button>
      <Button size="sm" variant="outline" className="gap-1.5" onClick={handleAsk}>
        <MessageCircleQuestion className="size-3.5" />
        Ask Your Twin
      </Button>
      <Button size="sm" variant={assigned ? "secondary" : "outline"} className="gap-1.5" onClick={handleAssign} disabled={assigned}>
        {assigned ? <Check className="size-3.5" /> : <UserCog className="size-3.5" />}
        {assigned ? "Assigned" : "Assign Your Twin"}
      </Button>
      <Button
        size="sm"
        variant={approved ? "secondary" : hasPendingApproval ? "default" : "outline"}
        className="gap-1.5"
        onClick={handleApprove}
        disabled={approved || !hasPendingApproval}
      >
        {approved ? <Check className="size-3.5" /> : <ShieldCheck className="size-3.5" />}
        {approved ? "Approved" : "Approve Twin's Action"}
      </Button>
    </div>
  );
}
