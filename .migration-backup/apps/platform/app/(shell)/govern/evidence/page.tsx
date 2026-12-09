import { EvidenceCentre } from "@/components/governance/evidence-centre";
import { readGovernanceConsole } from "@/lib/server/console/governance";
import { isConsoleViewer, requireConsoleAdmin } from "@/lib/server/viewer";

export const metadata = { title: "Compliance & Evidence Centre | SpineWorkspace Platform" };

export default async function EvidencePage() {
  const access = await requireConsoleAdmin();
  if (!isConsoleViewer(access)) return access;

  const executions = await readGovernanceConsole(access, "executions");
  return <EvidenceCentre executions={executions} />;
}
