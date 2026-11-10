import { ConsolePage, ModuleUnbound } from "@/components/console/module-page";

export default function Page() {
  return (
    <ConsolePage route="/govern/executions">
      <ModuleUnbound route="/govern/executions" />
    </ConsolePage>
  );
}
