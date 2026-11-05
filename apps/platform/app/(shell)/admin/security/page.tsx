import { ConsolePage, ModuleUnbound } from "@/components/console/module-page";

export default function Page() {
  return (
    <ConsolePage route="/admin/security">
      <ModuleUnbound route="/admin/security" />
    </ConsolePage>
  );
}
