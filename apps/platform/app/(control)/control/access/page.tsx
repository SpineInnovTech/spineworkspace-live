import { ConsolePage, ModuleUnbound } from "@/components/console/module-page";

export default function Page() {
  return (
    <ConsolePage route="/control/access">
      <ModuleUnbound route="/control/access" />
    </ConsolePage>
  );
}
