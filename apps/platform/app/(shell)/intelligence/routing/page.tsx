import { ConsolePage } from "@/components/console/module-page";
import { IntelligenceConsole } from "@/components/intelligence/intelligence-console";
import { SessionRecovery } from "@/components/shell/session-recovery";
import { getViewer } from "@/lib/server/viewer";
export const dynamic = "force-dynamic";
export default async function Page() {
  const viewer = await getViewer();
  if (!viewer) return <SessionRecovery />;
  return (
    <ConsolePage
      route="/intelligence/routing"
      title="Models & Routing"
      description="Admitted models, primary/fallback rules, budgets and source windows. Admitted is distinct from runnable."
    >
      <div data-uxpilot-frame="PLT-AIH-001">
        <IntelligenceConsole mode="routing" canManage={viewer.profile === "admin"} />
      </div>
    </ConsolePage>
  );
}
