"use client";

/**
 * TwinPlacement — reserved anchor that activates the shell-level Twin panel
 * for the current surface. When the projection profile's interactionPolicy
 * has twinState !== "silent", the Twin panel renders in the shell's right
 * column. This component sets the surface anchor so the Twin panel knows
 * which view it is contextual to.
 *
 * The Twin is silent by default. The runtime surfaces Twin observations only
 * when it has material signal (interactionPolicy.twinState === "material_signal").
 */

import { useEffect } from "react";
import { useTwin } from "@/lib/twin-context";

export function TwinPlacement({
  surface,
}: {
  surface?: string;
  anchor?: string;
  maxItems?: number;
}) {
  const twin = useTwin();

  useEffect(() => {
    if (surface && twin.twinState !== "silent") {
      twin.setSurface(surface);
    }
  }, [surface, twin]);

  // This component renders nothing — it is a context anchor only.
  // The Twin panel itself lives in the shell (WorkspaceTwinPanel).
  return null;
}
