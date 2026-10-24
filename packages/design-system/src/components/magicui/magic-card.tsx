"use client";

// Adapted from Magic UI (MIT), magic-card.tsx, blob 3b022df.
// Native pointer variables preserve its spotlight treatment without a second
// animation runtime; keyboard and reduced-motion users get a stable surface.
import type { CSSProperties, HTMLAttributes, PointerEvent } from "react";
import { cn } from "../../lib/utils";

export interface MagicCardProps extends HTMLAttributes<HTMLElement> {
  as?: "article" | "div";
  innerClassName?: string;
  gradientSize?: number;
  gradientColor?: string;
  gradientOpacity?: number;
  gradientFrom?: string;
  gradientTo?: string;
}

export function MagicCard({ as: Component = "article", className, innerClassName, children, gradientSize = 240, gradientColor = "#146BE914", gradientOpacity = 1, gradientFrom = "#146BE9", gradientTo = "#EB4379", style, ...props }: MagicCardProps) {
  function move(event: PointerEvent<HTMLElement>) {
    if (event.pointerType === "touch" || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const bounds = event.currentTarget.getBoundingClientRect();
    event.currentTarget.style.setProperty("--magic-x", `${event.clientX - bounds.left}px`);
    event.currentTarget.style.setProperty("--magic-y", `${event.clientY - bounds.top}px`);
  }
  return <Component {...props} className={cn("relative isolate overflow-hidden rounded-2xl border border-transparent", className)} onPointerMove={move} onPointerLeave={(event) => {
    event.currentTarget.style.setProperty("--magic-x", "-500px");
    event.currentTarget.style.setProperty("--magic-y", "-500px");
  }} style={{
    "--magic-x": "-500px", "--magic-y": "-500px",
    background: `linear-gradient(var(--iw-bg-card, #fff), var(--iw-bg-card, #fff)) padding-box, radial-gradient(${gradientSize}px circle at var(--magic-x) var(--magic-y), ${gradientFrom}, ${gradientTo}, var(--iw-border, #dce5ef) 100%) border-box`, ...style,
  } as CSSProperties}>
    <div aria-hidden="true" className="pointer-events-none absolute inset-0" style={{ opacity: gradientOpacity, background: `radial-gradient(${gradientSize}px circle at var(--magic-x) var(--magic-y), ${gradientColor}, transparent 100%)` }} />
    <div className={cn("relative flex h-full flex-col", innerClassName)}>{children}</div>
  </Component>;
}
