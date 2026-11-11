import { ConsolePage } from "@/components/console/module-page";
import { IntelligenceConsole } from "@/components/intelligence/intelligence-console";
import { SessionRecovery } from "@/components/shell/session-recovery";
import { getViewer } from "@/lib/server/viewer";
export const dynamic = "force-dynamic";
export default async function Page() {
  const viewer = await getViewer();
  if (!viewer) return <SessionRecovery />;
  return <ConsolePage route="/intelligence/twin/agents" description="Enroll read-only helpers delegated by Twin."><IntelligenceConsole mode="contributors" canManage={viewer.profile === "admin"} /></ConsolePage>;
}
