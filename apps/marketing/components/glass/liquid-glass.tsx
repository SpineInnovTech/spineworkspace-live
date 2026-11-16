import type { HTMLAttributes } from "react";
import { cn } from "@/lib/utils";

export type GlassSurfaceLevel = 1 | 2 | 3;

const SURFACE_CLASSES: Record<GlassSurfaceLevel, string> = {
  1: "glass-surface-1",
  2: "glass-surface-2",
  3: "glass-surface-3",
};

export function GlassAmbientBackdrop({ className }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        "pointer-events-none fixed inset-0 z-0 overflow-hidden bg-glass-base",
        className
      )}
    >
      <div className="glass-orb glass-orb-sapphire" />
      <div className="glass-orb glass-orb-cyan" />
      <div className="glass-orb glass-orb-ice" />
      <div className="glass-ambient-grid absolute inset-0 opacity-60" />
      <div className="glass-noise-overlay absolute inset-0" />
    </div>
  );
}

export function GlassPanel({
  surface = 1,
  interactive = false,
  className,
  children,
  ...props
}: HTMLAttributes<HTMLDivElement> & {
  surface?: GlassSurfaceLevel;
  interactive?: boolean;
}) {
  return (
    <div
      className={cn(
        "rounded-2xl text-foreground transition-[background-color,border-color,transform] duration-200 ease-out",
        SURFACE_CLASSES[surface],
        interactive && "hover:border-primary/25 hover:bg-primary/5 will-change-transform",
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}

export function GlassReadableWell({
  className,
  children,
  ...props
}: HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cn("glass-readable-well rounded-xl p-4 text-foreground", className)} {...props}>
      {children}
    </div>
  );
}
