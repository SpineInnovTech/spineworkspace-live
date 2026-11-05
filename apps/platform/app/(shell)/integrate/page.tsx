import Link from "next/link";
import { SourceStamp } from "@spineworkspace/design-system";
import { ConsolePage } from "@/components/console/module-page";
import { SharedConnectionsPanel } from "@/components/settings/shared-connections-panel";

/**
 * Integration Manager — shared connections for this tenant, read from the
 * tenant-scoped store behind /api/v1/connections. Connected once, shared by
 * every SpineWorkspace app.
 */
export default function IntegrationManagerPage() {
  return (
    <ConsolePage
      route="/integrate"
      actions={
        <Link
          href="/integrate/marketplace"
          className="inline-flex h-8 items-center rounded-md bg-primary px-3 text-xs font-medium text-primary-foreground hover:bg-primary/90"
        >
          Add from marketplace
        </Link>
      }
    >
      <div className="flex max-w-4xl flex-col gap-3">
        <SharedConnectionsPanel />
        <SourceStamp
          source={{
            name: "platform /api/v1/connections",
            contract: "tenant-scoped store · session tenant",
            verifiedAt: new Date().toISOString(),
          }}
        />
      </div>
    </ConsolePage>
  );
}
