import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { ConsolePage } from "@/components/console/module-page";
import { ConnectionRegistry } from "@/components/integration-manager/connection-registry";
import { SourcePanel } from "@/components/integration-manager/source-panel";
import { SessionRecovery } from "@/components/shell/session-recovery";
import { boardScopeKey } from "@/lib/board-scope";
import { getViewer } from "@/lib/server/viewer";

export const metadata = {
  title: "Connections — SpineWorkspace Platform",
};

const RELATED = [
  { href: "/marketplace", label: "Marketplace" },
  { href: "/hosts", label: "Hosts" },
  { href: "/activation", label: "Activation" },
];

/**
 * One view of every connection in the workspace (unified registry), followed
 * by the connector marketplace's own report of managed connections.
 */
export default async function ConnectionsPage() {
  const viewer = await getViewer();
  if (!viewer) return <SessionRecovery />;
  const scope = boardScopeKey(viewer);

  return (
    <ConsolePage
      route="/connections"
      title="Connections"
      description="Every connection in this workspace, in both ownership modes, with how each status is known."
    >
      <div className="flex flex-col gap-4">
        {viewer.profile !== "guest" ? <ConnectionRegistry key={scope} scope={scope} /> : null}
        <SourcePanel
          surfaceId="connections"
          title="Marketplace connections"
          scope={scope}
          description="Managed connections for this tenant, as reported by the connector marketplace."
        />
        <nav aria-label="Related views" className="flex flex-wrap gap-2">
          {RELATED.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="inline-flex items-center gap-1.5 rounded-md border border-border bg-card px-3 py-1.5 text-sm text-foreground transition-colors hover:bg-accent"
            >
              {item.label}
              <ArrowRight className="size-3.5 text-muted-foreground" aria-hidden />
            </Link>
          ))}
        </nav>
      </div>
    </ConsolePage>
  );
}
