import { ConsolePage, ModuleUnbound } from "@/components/console/module-page";

export default function Page() {
  return (
    <ConsolePage route="/context/knowledge">
      <ModuleUnbound route="/context/knowledge" />
    </ConsolePage>
  );
}
