import { ConsolePage } from "@/components/console/module-page";
import { IntelligenceConsole } from "@/components/intelligence/intelligence-console";
import { SessionRecovery } from "@/components/shell/session-recovery";
import { getViewer } from "@/lib/server/viewer";
export const dynamic = "force-dynamic";
export default async function Page() {
  const viewer = await getViewer();
  if (!viewer) return <SessionRecovery />;
  return <ConsolePage route="/intelligence/routing" description="Configure model routes admitted for this workspace."><IntelligenceConsole mode="routing" canManage={viewer.profile === "admin"} /></ConsolePage>;
}
