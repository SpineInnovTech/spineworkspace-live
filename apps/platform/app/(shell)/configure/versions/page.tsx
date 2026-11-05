import { ConsolePage, ModuleUnbound } from "@/components/console/module-page";

export default function Page() {
  return (
    <ConsolePage route="/configure/versions">
      <ModuleUnbound route="/configure/versions" />
    </ConsolePage>
  );
}
