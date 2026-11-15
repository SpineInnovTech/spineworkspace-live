"use client";

import { useRouter } from "next/navigation";
import { useCallback } from "react";
import { workbenchProjectionEventRequiresReread } from "@spineworkspace/types";

import { useCanvasStream } from "@/hooks/use-canvas-stream";

/**
 * Re-reads this projection when the Projection Engine names it in
 * projection.updated. A provider sync, a ping, or another spoke does not.
 */
export function WorkbenchHubEvents({ projectionId }: { projectionId: string }) {
  const router = useRouter();
  const reread = useCallback(() => {
    router.refresh();
  }, [router]);

  useCanvasStream(undefined, (event) => {
    if (workbenchProjectionEventRequiresReread(projectionId, event.type, event.data)) reread();
  });

  return null;
}
