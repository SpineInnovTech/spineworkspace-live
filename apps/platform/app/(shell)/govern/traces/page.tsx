import { ConsolePage, ModuleUnbound } from "@/components/console/module-page";

export default function Page() {
  return (
    <ConsolePage route="/govern/traces">
      <ModuleUnbound route="/govern/traces" />
    </ConsolePage>
  );
}
