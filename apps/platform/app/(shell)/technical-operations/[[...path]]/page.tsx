import { redirectToWorkbench } from "@/lib/server/workbench-redirect";
import { workbenchPathFor } from "@/lib/workbench-relocations";

/** Domain work moved to the Workbench; the Console keeps only this redirect. */
export default async function Page({ params }: { params: Promise<{ path?: string[] }> }) {
  const { path } = await params;
  redirectToWorkbench(workbenchPathFor("technical-operations", path));
}
