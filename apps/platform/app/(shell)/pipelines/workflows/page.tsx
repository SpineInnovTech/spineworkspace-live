import { ConsolePage, ModuleUnbound } from "@/components/console/module-page";

export default function Page() {
  return (
    <ConsolePage route="/pipelines/workflows">
      <ModuleUnbound route="/pipelines/workflows" />
    </ConsolePage>
  );
}
