import { ConsolePage, ModuleUnbound } from "@/components/console/module-page";

export default function Page() {
  return (
    <ConsolePage route="/capabilities/network">
      <ModuleUnbound route="/capabilities/network" />
    </ConsolePage>
  );
}
