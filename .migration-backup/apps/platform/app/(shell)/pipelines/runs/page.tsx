import { ConsolePage } from "@/components/console/module-page";
import { PipelineConsole } from "@/components/pipelines/pipeline-console";
import { SessionRecovery } from "@/components/shell/session-recovery";
import { getViewer } from "@/lib/server/viewer";

export const dynamic = "force-dynamic";
export default async function Page() {
  const viewer = await getViewer();
  if (!viewer) return <SessionRecovery />;
  return <ConsolePage route="/pipelines/runs" description="Inspect workspace-scoped runs and their recorded checkpoints.">
    <PipelineConsole mode="runs" canManage={viewer.profile === "admin"} />
  </ConsolePage>;
}
