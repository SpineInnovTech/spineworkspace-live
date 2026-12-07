import { notFound } from "next/navigation";
import Link from "next/link";
import { Button, Panel } from "@spineworkspace/design-system/primitives";
import { findModule } from "@spineworkspace/spine-fabric-ui";
import { ConsolePage } from "@/components/console/module-page";
import { SessionRecovery } from "@/components/shell/session-recovery";
import { findDestination, isDestinationVisible } from "@/lib/navigation-catalog";
import { getViewer } from "@/lib/server/viewer";

export default async function Page({ params }: { params: Promise<{ module: string }> }) {
  const [viewer, { module: slug }] = await Promise.all([getViewer(), params]);
  if (!viewer) return <SessionRecovery />;
  const module = findModule(slug);
  if (!module) notFound();

  const routes = (slug === "entity-store" ? ["/context/graph"] : module.consoleRoutes)
    .flatMap((href) => {
      const match = findDestination(href);
      return match && isDestinationVisible(match.destination, viewer.profile) ? [match.destination] : [];
    });
  return (
    <ConsolePage route="/fabric" title={module.name} description={module.description}
      actions={<Button asChild variant="outline"><Link href="/fabric">Store overview</Link></Button>}>
      <div className="space-y-4">
        <Panel title="Workspace views" description={routes.length ? "Open an existing Workspace view for the available evidence." : "No verified Workspace view is linked for this store yet."}>
          {routes.length ? <ul className="flex flex-wrap gap-2">{routes.map(({ route, label }) => (
            <li key={route}><Button asChild variant="outline"><Link href={route}>{label}</Link></Button></li>
          ))}</ul> : null}
        </Panel>
        <Panel title="Screen registry" description="Design inventory; listed screens are not a claim of live data or actions.">
          <ul className="grid gap-2 text-sm sm:grid-cols-2">{module.screens.map(screen => (
            <li key={screen} className="rounded-md border border-border px-4 py-3">{screen}</li>
          ))}</ul>
        </Panel>
      </div>
    </ConsolePage>
  );
}
