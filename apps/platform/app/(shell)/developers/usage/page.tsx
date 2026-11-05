import { ConsolePage, ModuleUnbound } from "@/components/console/module-page";

export default function Page() {
  return (
    <ConsolePage route="/developers/usage">
      <ModuleUnbound route="/developers/usage" />
    </ConsolePage>
  );
}
