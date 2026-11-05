import { ConsolePage, ModuleUnbound } from "@/components/console/module-page";

export default function Page() {
  return (
    <ConsolePage route="/developers/playground">
      <ModuleUnbound route="/developers/playground" />
    </ConsolePage>
  );
}
