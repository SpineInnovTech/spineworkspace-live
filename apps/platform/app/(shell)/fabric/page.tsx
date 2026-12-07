import { FabricStore } from "@/components/context/fabric-store";
import { SessionRecovery } from "@/components/shell/session-recovery";
import { getViewer } from "@/lib/server/viewer";

export const metadata = { title: "Spine Fabric Store Overview" };

export default async function Page() {
  if (!await getViewer()) return <SessionRecovery />;
  return <div className="p-4 sm:p-6 lg:p-7"><FabricStore /></div>;
}
