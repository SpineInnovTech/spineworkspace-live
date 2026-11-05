import { ConsolePage, ModuleUnbound } from "@/components/console/module-page";

export default function Page() {
  return (
    <ConsolePage route="/capabilities/assets">
      <ModuleUnbound route="/capabilities/assets" />
    </ConsolePage>
  );
}
