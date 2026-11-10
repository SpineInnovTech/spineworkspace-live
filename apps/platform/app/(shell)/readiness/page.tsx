import { SessionRecovery } from "@/components/shell/session-recovery";
import { ConsolePage } from "@/components/console/module-page";
import { ReadinessClient } from "@/components/overview/readiness-client";
import { getViewer } from "@/lib/server/viewer";

export default async function ReadinessPage() {
  const viewer = await getViewer();
  if (!viewer) return <SessionRecovery />;
  return (
    <ConsolePage route="/readiness">
      <div className="max-w-3xl">
        <ReadinessClient scope={viewer} full />
      </div>
    </ConsolePage>
  );
}
