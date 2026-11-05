import { ConsolePage, ModuleUnbound } from "@/components/console/module-page";

export default function Page() {
  return (
    <ConsolePage route="/context/graph">
      <ModuleUnbound route="/context/graph" />
    </ConsolePage>
  );
}
