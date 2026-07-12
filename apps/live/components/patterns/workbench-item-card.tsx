import { cn } from "@/lib/utils";
import { StatusBadge } from "@/components/patterns/status-badge";
import { ConnectorIcon } from "@/components/patterns/connector-icon";
import type { WorkbenchItem } from "@/lib/data/types";
import { workbenchPriorityMeta, workbenchStateMeta } from "@/lib/status-tone";
import { formatRelativeTime } from "@/lib/format";

interface WorkbenchItemCardProps {
  item: WorkbenchItem;
  connectorLogoToken?: string;
  selected?: boolean;
  onSelect?: (id: string) => void;
}

export function WorkbenchItemCard({ item, connectorLogoToken, selected, onSelect }: WorkbenchItemCardProps) {
  const priorityMeta = workbenchPriorityMeta[item.priority];
  const stateMeta = workbenchStateMeta[item.state];

  return (
    <button
      type="button"
      onClick={() => onSelect?.(item.id)}
      className={cn(
        "flex w-full flex-col gap-2.5 rounded-xl border px-4 py-3.5 text-left transition-colors",
        selected ? "border-primary bg-primary/5" : "border-border bg-card hover:border-primary/30 hover:bg-accent/30"
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-2 min-w-0">
          {connectorLogoToken && <ConnectorIcon token={connectorLogoToken} size="sm" />}
          <h3 className="truncate text-sm font-semibold text-foreground">{item.title}</h3>
        </div>
        <StatusBadge label={priorityMeta.label} tone={priorityMeta.tone} withDot={false} className="shrink-0" />
      </div>
      <p className="line-clamp-2 text-sm text-muted-foreground">{item.summary}</p>
      <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
        <StatusBadge label={stateMeta.label} tone={stateMeta.tone} />
        <span>·</span>
        <span>{formatRelativeTime(item.updatedAt)}</span>
        {item.tags.slice(0, 2).map((tag) => (
          <span key={tag} className="rounded-md bg-muted px-1.5 py-0.5">#{tag}</span>
        ))}
      </div>
    </button>
  );
}
