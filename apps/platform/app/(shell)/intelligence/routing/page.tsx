import { ConsolePage, ModuleUnbound } from "@/components/console/module-page";

export default function Page() {
  return (
    <ConsolePage route="/intelligence/routing">
      <ModuleUnbound route="/intelligence/routing" />
    </ConsolePage>
  );
}
