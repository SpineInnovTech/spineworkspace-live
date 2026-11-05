import { ConsolePage, ModuleUnbound } from "@/components/console/module-page";

export default function Page() {
  return (
    <ConsolePage route="/configure/routes">
      <ModuleUnbound route="/configure/routes" />
    </ConsolePage>
  );
}
