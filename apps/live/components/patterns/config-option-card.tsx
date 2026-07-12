import type { ReactNode } from "react";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

interface ConfigOptionCardProps {
  title: string;
  description?: string;
  icon?: ReactNode;
  selected?: boolean;
  recommended?: boolean;
  onClick?: () => void;
  className?: string;
}

export function ConfigOptionCard({
  title,
  description,
  icon,
  selected = false,
  recommended = false,
  onClick,
  className,
}: ConfigOptionCardProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "relative flex flex-col items-start gap-2 rounded-2xl border-2 p-4 text-left transition-all",
        selected
          ? "border-primary bg-primary/5 shadow-sm shadow-primary/10"
          : "border-border bg-card hover:border-primary/30 hover:bg-accent/30",
        className
      )}
    >
      {selected && (
        <span className="absolute -top-2 -right-2 flex size-5 items-center justify-center rounded-full bg-primary text-primary-foreground">
          <Check className="size-3" strokeWidth={3} />
        </span>
      )}
      {recommended && (
        <span className="absolute top-3 right-3 rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-primary">
          Recommended
        </span>
      )}
      {icon}
      <div className="space-y-0.5">
        <div className="text-sm font-semibold text-foreground">{title}</div>
        {description && <p className="text-xs text-muted-foreground">{description}</p>}
      </div>
    </button>
  );
}
