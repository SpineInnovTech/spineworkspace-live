"use client";

import Link from "next/link";
import {
  ActingAs,
  Inspector,
  InspectorSection,
} from "@spineworkspace/design-system";
import type { ViewerFacts } from "./console-shell";

export function TwinRail({ viewer, onClose }: { viewer: ViewerFacts; onClose: () => void }) {
  return (
    <div id="console-twin" className="fixed inset-y-12 right-0 z-30 w-full max-w-sm shadow-xl lg:static lg:w-80 lg:shrink-0 lg:shadow-none xl:w-96">
      <Inspector
        title="Twin"
        subtitle="runs-as: your One Access claims"
        onClose={onClose}
      >
        <InspectorSection kind="identity" title="Acting as">
          <ActingAs
            principal={viewer.userId}
            role={viewer.profile}
            tenant={viewer.tenantId}
            environment={viewer.environment}
            className="w-full"
          />
          <p className="mt-2 text-[11px] leading-4 text-muted-foreground">
            Twin ≤ User. Authority flows down and narrows; the Twin never holds a role of its
            own.
          </p>
        </InspectorSection>
        <InspectorSection kind="actions" title="Twin Home">
          <p className="text-xs text-muted-foreground">Explore an objective and inspect your saved runs in this workspace.</p>
          <Link href="/intelligence/twin" onClick={onClose} className="mt-2 inline-block text-xs font-medium text-primary hover:underline">
            Open Twin Home
          </Link>
        </InspectorSection>
      </Inspector>
    </div>
  );
}
