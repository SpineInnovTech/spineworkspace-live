import { ConsolePage } from "@/components/console/module-page";
import { RegistryConsole } from "@/components/control/registry-console";
import { requirePlatformOwner } from "@/lib/server/viewer";

export default async function RegistriesPage() {
  await requirePlatformOwner();
  return (
    <ConsolePage
      route="/control/registries"
      description="Inspect canonical definition and runtime registries, validate their references, and record exact inspection reviews."
    >
      <RegistryConsole />
    </ConsolePage>
  );
}
