import { ConsolePage, ModuleUnbound } from "@/components/console/module-page";

export default function Page() {
  return (
    <ConsolePage route="/configure/schemas">
      <ModuleUnbound route="/configure/schemas" />
    </ConsolePage>
  );
}
