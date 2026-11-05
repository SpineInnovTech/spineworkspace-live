import { ConsolePage, ModuleUnbound } from "@/components/console/module-page";

export default function Page() {
  return (
    <ConsolePage route="/govern/audit">
      <ModuleUnbound route="/govern/audit" />
    </ConsolePage>
  );
}
