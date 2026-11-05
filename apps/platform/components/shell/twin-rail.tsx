"use client";

import Link from "next/link";
import {
  ActingAs,
  Inspector,
  InspectorSection,
  PlatformBadge,
  StateSurface,
  unbound,
} from "@spineworkspace/design-system";
import type { ViewerFacts } from "./console-shell";

/**
 * The console's one conversational surface. The Twin runs as a delegate of the
 * viewer's claims; the rail shows those claims before anything else. Until the
 * `twin.session` contract is bound, the body is an honest `unbound` state.
 */
export function TwinRail({ viewer, onClose }: { viewer: ViewerFacts; onClose: () => void }) {
  const state = unbound<never>(
    "Twin session",
    "No authorized twin.session contract is bound to this console. The Twin opens here once the gateway exposes a tenant-scoped session that runs as your claims."
  );

  return (
    <div id="console-twin" className="hidden w-80 shrink-0 lg:block xl:w-96">
      <Inspector
        title="Twin"
        subtitle="runs-as: your One Access claims"
        badge={<PlatformBadge variant="unbound">unbound</PlatformBadge>}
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
        <InspectorSection kind="state" title="Session">
          <StateSurface
            state={state}
            compact
            bindAction={
              <Link href="/intelligence/twin" className="text-xs font-medium text-primary hover:underline">
                Open Twin surface
              </Link>
            }
          >
            {() => null}
          </StateSurface>
        </InspectorSection>
      </Inspector>
    </div>
  );
}
