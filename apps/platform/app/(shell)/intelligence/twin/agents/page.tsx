import { notFound } from "next/navigation";

import { ConsolePage, ModuleUnbound } from "@/components/console/module-page";
import { getViewer } from "@/lib/server/viewer";

const ROUTE = "/intelligence/twin/agents";

export default async function TwinContributorsPage() {
  const viewer = await getViewer();
  if (viewer?.profile !== "admin") notFound();

  return (
    <ConsolePage
      route={ROUTE}
      title="Twin contributors"
      description="Inspect the contributors that support Twin within your organization."
    >
      <ModuleUnbound route={ROUTE} />
    </ConsolePage>
  );
}
