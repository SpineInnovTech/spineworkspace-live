import { cn } from "@/lib/utils";
import type { SetupStatus } from "./setup-data";

const STATUS_COPY: Record<SetupStatus, string> = {
  ready: "Recorded",
  action: "Verify",
  excluded: "Excluded",
  unavailable: "Unavailable",
  "after-publish": "Verify after publish",
  unset: "Outside scope",
};

const DOT_STYLES: Record<SetupStatus, string> = {
  ready: "bg-primary border-primary",
  action: "border-foreground bg-transparent",
  excluded: "border-destructive bg-destructive",
  unavailable: "border-muted-foreground bg-transparent border-dashed",
  "after-publish": "border-muted-foreground bg-transparent border-dashed",
  unset: "border-border bg-muted",
};

const TEXT_STYLES: Record<SetupStatus, string> = {
  ready: "text-primary",
  action: "text-foreground",
  excluded: "text-destructive",
  unavailable: "text-muted-foreground",
  "after-publish": "text-muted-foreground",
  unset: "text-muted-foreground",
};

export function SetupStatusLabel({ status }: { status: SetupStatus }) {
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center gap-1.5 text-xs font-medium",
        TEXT_STYLES[status]
      )}
    >
      <span aria-hidden="true" className={cn("size-2 rounded-full border", DOT_STYLES[status])} />
      {STATUS_COPY[status]}
    </span>
  );
}

export function countActions(statuses: SetupStatus[]) {
  return statuses.filter((status) => status === "action").length;
}
