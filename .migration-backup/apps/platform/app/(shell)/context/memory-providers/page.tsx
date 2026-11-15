import { ConsolePage } from "@/components/console/module-page";
import { IntelligenceConsole } from "@/components/intelligence/intelligence-console";
import { SessionRecovery } from "@/components/shell/session-recovery";
import { getViewer } from "@/lib/server/viewer";
export const dynamic = "force-dynamic";
export default async function Page() {
  const viewer = await getViewer();
  if (!viewer) return <SessionRecovery />;
  return <ConsolePage route="/context/memory-providers" description="Configure workspace-scoped contextual memory access."><IntelligenceConsole mode="memory" canManage={viewer.profile === "admin"} /></ConsolePage>;
}
