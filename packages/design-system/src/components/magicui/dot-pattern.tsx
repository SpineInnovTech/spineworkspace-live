"use client";

// Adapted from Magic UI (MIT), dot-pattern.tsx, blob db8eb89.
// A static SVG pattern keeps decoration deterministic and avoids motion overhead.
import { useId, type SVGProps } from "react";
import { cn } from "../../lib/utils";

export function DotPattern({ width = 20, height = 20, className, ...props }: SVGProps<SVGSVGElement>) {
  const id = useId();
  return <svg aria-hidden="true" focusable="false" className={cn("pointer-events-none absolute inset-0 h-full w-full", className)} {...props}>
    <defs><pattern id={id} width={width} height={height} patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r="1" fill="currentColor" /></pattern></defs>
    <rect width="100%" height="100%" fill={`url(#${id})`} />
  </svg>;
}
