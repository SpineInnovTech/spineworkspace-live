import { ConsolePage, ModuleUnbound } from "@/components/console/module-page";

export default function Page() {
  return (
    <ConsolePage route="/intelligence/playground">
      <ModuleUnbound route="/intelligence/playground" />
    </ConsolePage>
  );
}
