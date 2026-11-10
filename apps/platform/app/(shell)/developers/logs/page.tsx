import { ConsolePage, ModuleUnbound } from "@/components/console/module-page";

export default function Page() {
  return (
    <ConsolePage route="/developers/logs">
      <ModuleUnbound route="/developers/logs" />
    </ConsolePage>
  );
}
