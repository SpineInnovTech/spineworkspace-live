"use client";

import Link from "next/link";
import { ActingAs, Button, Inspector, InspectorSection } from "@spineworkspace/design-system/primitives";
import { TWIN_HOME_ROUTE } from "@/lib/console-navigation";
import type { ViewerFacts } from "./console-shell";

/** A contextual entry into the same Twin Home, not a second session store. */
export function TwinRail({ viewer, onClose }: { viewer: ViewerFacts; onClose: () => void }) {
  return (
    <div id="console-twin" className="fixed inset-y-12 right-0 z-30 w-full max-w-sm overflow-y-auto border-l border-border bg-background shadow-lg lg:static lg:w-80 lg:shrink-0 lg:shadow-none xl:w-96">
      <Inspector title="Twin" subtitle="The same Twin, wherever you work" onClose={onClose}>
        <InspectorSection kind="identity" title="Acting context">
          <ActingAs principal={viewer.userId} role={viewer.profile} tenant={viewer.tenantId} environment={viewer.environment} className="w-full" />
          <p className="mt-3 text-sm leading-6 text-muted-foreground">Requests use your verified session. The Twin cannot expand your permissions.</p>
        </InspectorSection>
        <InspectorSection kind="state" title="Start or inspect an objective">
          <p className="text-sm leading-6">Twin Home brings objectives, recent runs and evidence together. Model responses are not external actions.</p>
          <Button asChild className="mt-4">
            <Link href={TWIN_HOME_ROUTE} onClick={onClose}>Open Twin Home</Link>
          </Button>
          <p className="mt-4 text-sm leading-6 text-muted-foreground">Automatic attachment of the selected page or record is not yet bound. No page content is sent from this rail.</p>
        </InspectorSection>
      </Inspector>
    </div>
  );
}
