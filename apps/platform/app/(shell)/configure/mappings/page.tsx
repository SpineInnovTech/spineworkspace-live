import { ConsolePage, ModuleUnbound } from "@/components/console/module-page";

export default function Page() {
  return (
    <ConsolePage route="/configure/mappings">
      <ModuleUnbound route="/configure/mappings" />
    </ConsolePage>
  );
}
