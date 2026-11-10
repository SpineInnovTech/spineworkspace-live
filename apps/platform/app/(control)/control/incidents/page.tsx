import { ConsolePage, ModuleUnbound } from "@/components/console/module-page";

export default function Page() {
  return (
    <ConsolePage route="/control/incidents">
      <ModuleUnbound route="/control/incidents" />
    </ConsolePage>
  );
}
