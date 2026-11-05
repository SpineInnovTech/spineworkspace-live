import { ConsolePage, ModuleUnbound } from "@/components/console/module-page";

export default function Page() {
  return (
    <ConsolePage route="/admin/billing">
      <ModuleUnbound route="/admin/billing" />
    </ConsolePage>
  );
}
