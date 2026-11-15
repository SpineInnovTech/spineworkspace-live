import { SessionRecovery } from "@/components/shell/session-recovery";
import { ConsolePage } from "@/components/console/module-page";
import { ContinuityConsole } from "@/components/continuity/continuity-console";
import { getViewer } from "@/lib/server/viewer";
export const dynamic = "force-dynamic";
export default async function Page() {
  const viewer = await getViewer(); if (!viewer) return <SessionRecovery />;
  return <ConsolePage route="/pipelines/reconciliation"><ContinuityConsole mode="reconciliation" /></ConsolePage>;
}
