import { ConsolePage } from "@/components/console/module-page";
import { PipelineConsole } from "@/components/pipelines/pipeline-console";
import { SessionRecovery } from "@/components/shell/session-recovery";
import { getViewer } from "@/lib/server/viewer";

export const metadata = {
  title: "Pipelines — SpineWorkspace Platform",
};

export const dynamic = "force-dynamic";
export default async function Page() {
  const viewer = await getViewer();
  if (!viewer) return <SessionRecovery />;
  return (
    <ConsolePage
      route="/pipelines"
      title="Pipelines & Event Backbone"
      description="Continuous ingestion, normalization, living-knowledge refresh, and durable queue/DLQ replay with evidence per stage."
    >
      <div data-uxpilot-frame="PLT-CTX-003">
        <PipelineConsole mode="overview" canManage={viewer.profile === "admin"} />
      </div>
    </ConsolePage>
  );
}
