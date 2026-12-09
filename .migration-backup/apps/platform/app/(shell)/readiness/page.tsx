import { SessionRecovery } from "@/components/shell/session-recovery";
import { ActivityReadinessPage } from "@/components/overview/activity-readiness-page";
import { ReadinessClient } from "@/components/overview/readiness-client";
import { getViewer } from "@/lib/server/viewer";

export default async function ReadinessPage() {
  const viewer = await getViewer();
  if (!viewer) return <SessionRecovery />;
  return (
    <ActivityReadinessPage route="/readiness" profile={viewer.profile}>
      <ReadinessClient scope={viewer} full />
    </ActivityReadinessPage>
  );
}
