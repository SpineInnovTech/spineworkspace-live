import { ConsolePage, ModuleUnbound } from "@/components/console/module-page";

export default function Page() {
  return (
    <ConsolePage route="/control/fleet">
      <ModuleUnbound route="/control/fleet" />
    </ConsolePage>
  );
}
