import { ConsolePage, ModuleUnbound } from "@/components/console/module-page";

export default function Page() {
  return (
    <ConsolePage route="/admin/members">
      <ModuleUnbound route="/admin/members" />
    </ConsolePage>
  );
}
