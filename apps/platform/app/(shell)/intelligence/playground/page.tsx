import { ConsolePage } from "@/components/console/module-page";
import { IntelligenceConsole } from "@/components/intelligence/intelligence-console";
import { SessionRecovery } from "@/components/shell/session-recovery";
import { getViewer } from "@/lib/server/viewer";
export const dynamic = "force-dynamic";
export default async function Page() {
  const viewer = await getViewer();
  if (!viewer) return <SessionRecovery />;
  return <ConsolePage route="/intelligence/playground" description="Inspect prompt and context routing with no inference."><IntelligenceConsole mode="playground" canManage={viewer.profile === "admin"} /></ConsolePage>;
}
