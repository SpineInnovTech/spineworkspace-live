import { ConsolePage, ModuleUnbound } from "@/components/console/module-page";

export default function ReleasesPage() {
  return (
    <ConsolePage route="/control/releases">
      <ModuleUnbound route="/control/releases" />
    </ConsolePage>
  );
}
