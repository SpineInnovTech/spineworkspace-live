import { SessionRecovery } from "@/components/shell/session-recovery";
import Link from "next/link";
import { Banner, Button, Field, FieldGroup, Panel } from "@spineworkspace/design-system";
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
              <FieldGroup columns={2} className="grid-cols-1 [&>div]:min-w-0 [&>div]:flex-col [&>div]:items-start [&>div]:gap-1 [&>div>span:last-child]:max-w-full [&>div>span:last-child]:whitespace-normal">
                <Field label="Deployment lane" value={model.lane} />
                <Field label="Compiler" value={model.artifact.provenance.compilerVersion} mono />
                <Field label="Source revision" value={<span className="break-all">{model.artifact.provenance.codeSha ?? "Not recorded"}</span>} mono />
                <Field label="Effective configuration hash" value={<span className="break-all">{model.artifact.provenance.effectiveConfigSha}</span>} mono />
              </FieldGroup>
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
