import { Banner } from "@spineworkspace/design-system/primitives";
import { ConsolePage } from "@/components/console/module-page";
import { SessionRecovery } from "@/components/shell/session-recovery";
import { getViewer } from "@/lib/server/viewer";

export const dynamic = "force-dynamic";

/** Help links to the published docs host. Diagnostic export is not a bound contract. */
export default async function HelpPage() {
  const viewer = await getViewer();
  if (!viewer) return <SessionRecovery />;

  return (
    <ConsolePage
      route="/help"
      title="Help"
      description="Documentation for the Platform console. Diagnostic export is not configured."
      binding="unsupported"
    >
      <Banner variant="info" title="Documentation">
        Published product documentation is at{" "}
        <a className="underline" href="https://docs.spineworkspace.com">
          docs.spineworkspace.com
        </a>
        .
      </Banner>
      <Banner variant="warning" title="Not configured" className="mt-4">
        A redacted diagnostic bundle and a support-case handoff are not configured. This page does not collect or export session data.
      </Banner>
    </ConsolePage>
  );
}
