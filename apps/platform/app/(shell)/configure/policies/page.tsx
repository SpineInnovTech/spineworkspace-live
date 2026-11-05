import { ConsolePage, ModuleUnbound } from "@/components/console/module-page";

export default function Page() {
  return (
    <ConsolePage route="/configure/policies">
      <ModuleUnbound route="/configure/policies" />
    </ConsolePage>
  );
}
