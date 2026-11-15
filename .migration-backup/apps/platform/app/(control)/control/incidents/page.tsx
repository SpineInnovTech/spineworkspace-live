import { ConsolePage } from "@/components/console/module-page";
import { ControlConsole } from "@/components/control/control-console";
import { requirePlatformOwner } from "@/lib/server/viewer";

export default async function IncidentsPage() {
  await requirePlatformOwner();
  return <ConsolePage route="/control/incidents"><ControlConsole view="incidents" /></ConsolePage>;
}
