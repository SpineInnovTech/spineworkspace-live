import { ConsolePage, ModuleUnbound } from "@/components/console/module-page";

export default function Page() {
  return (
    <ConsolePage route="/admin/organizations">
      <ModuleUnbound route="/admin/organizations" />
    </ConsolePage>
  );
}
