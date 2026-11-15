import { SessionRecovery } from "@/components/shell/session-recovery";
import Link from "next/link";
import { Banner, Button, Panel } from "@spineworkspace/design-system/primitives";
import { ConsoleFact } from "@/components/console/console-fields";
import { ConsolePage } from "@/components/console/module-page";
import { loadFabricReadModel } from "@/lib/server/fabric";
import { canReadConsoleData, getViewer } from "@/lib/server/viewer";

export default async function CompiledVersionsPage() {
  const viewer = await getViewer();
  if (!viewer) return <SessionRecovery />;

  const canRead = canReadConsoleData(viewer);
  const model = canRead ? loadFabricReadModel() : null;

  return (
    <ConsolePage
      route="/configure/versions"
      title="Compiled configuration versions"
      description="Read the compiled deployment artifact and identify the release it came from."
    >
      <div className="space-y-4">
        {!model ? (
          <Banner variant="destructive" title="Access denied">Your profile cannot read configuration provenance.</Banner>
        ) : model.state === "unavailable" ? (
          <Banner variant="warning" title="Compiled artifact unavailable">{model.notice}</Banner>
        ) : (
          <>
            <Panel title="Bundled artifact" description="Source: Configuration Fabric compiler output bundled with this Platform build.">
              <div className="grid gap-x-6 gap-y-4 sm:grid-cols-2">
                <ConsoleFact label="Deployment lane" value={model.lane} />
                <ConsoleFact label="Compiler" value={model.artifact.provenance.compilerVersion} mono />
                <ConsoleFact label="Source revision" value={model.artifact.provenance.codeSha ?? "Not recorded"} mono />
                <ConsoleFact label="Effective configuration hash" value={model.artifact.provenance.effectiveConfigSha} mono />
              </div>
              {viewer.platformOwner ? (
                <Button asChild variant="link" className="mt-3 h-auto px-0">
                  <Link href="/platform/configuration-fabric">Inspect artifact manifests and provenance →</Link>
                </Button>
              ) : null}
            </Panel>
            <Banner variant="info" title="Release history requires the release owner">
              This build exposes one compiled artifact. Comparing compiled releases and confirming the running revision require a release history and runtime readback contract.
            </Banner>
          </>
        )}
        <Button asChild variant="link" className="h-auto px-0">
          <Link href="/configuration">Open workspace drafts and runtime readback →</Link>
        </Button>
      </div>
    </ConsolePage>
  );
}
