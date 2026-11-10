import { ConsolePage, ModuleUnbound } from "@/components/console/module-page";

export default function Page() {
  return (
    <ConsolePage route="/govern/observability">
      <ModuleUnbound route="/govern/observability" />
    </ConsolePage>
  );
}
