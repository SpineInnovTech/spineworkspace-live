import Link from "next/link";
import { Button } from "@spineworkspace/design-system/primitives";
import { ConsolePage, ModuleUnbound } from "@/components/console/module-page";
import { SessionRecovery } from "@/components/shell/session-recovery";
import { findDestination, isDestinationVisible } from "@/lib/navigation-catalog";
import { getViewer } from "@/lib/server/viewer";
import { notFound } from "next/navigation";

const route = "/capabilities/releases";

export const metadata = { title: "Release Manager — SpineWorkspace Platform" };

export default async function ReleaseManagerPage() {
  const viewer = await getViewer();
  if (!viewer) return <SessionRecovery />;
  const release = findDestination(route)?.destination;
  if (!release || !isDestinationVisible(release, viewer.profile)) notFound();
  const marketplace = findDestination("/integrate/marketplace")?.destination;

  return (
    <ConsolePage
      route={route}
      description="Package release readiness is not published to Workspace. Marketplace listings are publication records, not release or deployment evidence."
      actions={marketplace && isDestinationVisible(marketplace, viewer.profile) ? (
        <Button asChild variant="outline">
          <Link href="/integrate/marketplace?tab=published">Published Marketplace listings</Link>
        </Button>
      ) : undefined}
    >
      <ModuleUnbound route={route} />
    </ConsolePage>
  );
}
