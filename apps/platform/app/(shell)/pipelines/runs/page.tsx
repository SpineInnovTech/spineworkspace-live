import { ConsolePage, ModuleUnbound } from "@/components/console/module-page";

export default function Page() {
  return (
    <ConsolePage route="/pipelines/runs">
      <ModuleUnbound route="/pipelines/runs" />
    </ConsolePage>
  );
}
