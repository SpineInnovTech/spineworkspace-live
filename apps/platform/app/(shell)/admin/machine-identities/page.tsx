import { ConsolePage, ModuleUnbound } from "@/components/console/module-page";

export const metadata = {
  title: "Machine Identities — SpineWorkspace Platform",
};

/**
 * Machine Identities: proposed management view with no bound contract yet.
 * It states the contract it needs and shows nothing else; see docs/operations/platform-management-coverage.md.
 */
export default function Page() {
  return (
    <ConsolePage route="/admin/machine-identities" linkCurrent>
      <ModuleUnbound route="/admin/machine-identities" />
    </ConsolePage>
  );
}
