import { ConsolePage, ModuleUnbound } from "@/components/console/module-page";

export default function Page() {
  return (
    <ConsolePage route="/govern/policies">
      <ModuleUnbound route="/govern/policies" />
    </ConsolePage>
  );
}
