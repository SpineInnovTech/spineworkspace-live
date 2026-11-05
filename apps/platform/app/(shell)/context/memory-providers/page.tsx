import { ConsolePage, ModuleUnbound } from "@/components/console/module-page";

export default function Page() {
  return (
    <ConsolePage route="/context/memory-providers">
      <ModuleUnbound route="/context/memory-providers" />
    </ConsolePage>
  );
}
