import type { CSSProperties } from "react";

import { cn } from "@/lib/utils";

const ACTIVE_CELLS = [
  [7, 8, 0],
  [22, 18, 1.2],
  [74, 10, 2.4],
  [88, 30, 0.8],
  [13, 54, 3.1],
  [39, 42, 1.8],
  [64, 58, 3.8],
  [92, 70, 2.1],
  [27, 82, 4.2],
  [72, 88, 0.4],
] as const;

/**
 * A deterministic, CSS-driven Magic UI grid treatment.
 *
 * The component intentionally avoids random values so server and client output
 * remain identical. Motion is decorative and disabled by the shared
 * prefers-reduced-motion rules.
 */
export function AnimatedGridPattern({ className }: { className?: string }) {
  return (
    <div className={cn("ws-animated-grid-pattern", className)} aria-hidden="true">
      {ACTIVE_CELLS.map(([x, y, delay]) => (
        <span
          key={`${x}-${y}`}
          style={
            {
              "--ws-grid-x": `${x}%`,
              "--ws-grid-y": `${y}%`,
              "--ws-grid-delay": `${delay}s`,
            } as CSSProperties
          }
        />
      ))}
    </div>
  );
}
