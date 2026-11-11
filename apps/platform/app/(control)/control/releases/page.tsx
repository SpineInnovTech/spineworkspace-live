import { ConsolePage } from "@/components/console/module-page";
import { ControlConsole } from "@/components/control/control-console";
import { requirePlatformOwner } from "@/lib/server/viewer";

export default async function ReleasesPage() {
  await requirePlatformOwner();
  return <ConsolePage route="/control/releases"><ControlConsole view="releases" /></ConsolePage>;
}
