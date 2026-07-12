import { Zap } from "lucide-react";
import { cn } from "@/lib/utils";

interface CapabilityBadgesProps {
  capabilities: string[];
  className?: string;
}

/** What a connected tool is authorized to read into the Spine — surfaced wherever a tool's data shows up, not just in the marketplace. */
export function CapabilityBadges({ capabilities, className }: CapabilityBadgesProps) {
  if (capabilities.length === 0) return null;

  return (
    <div className={cn("flex flex-wrap gap-1.5", className)}>
      {capabilities.map((cap) => (
        <span
          key={cap}
          className="inline-flex items-center gap-1 rounded-md bg-muted px-2 py-1 font-mono text-xs text-muted-foreground"
        >
          <Zap className="size-3 text-primary" />
          {cap}
        </span>
      ))}
    </div>
  );
}
