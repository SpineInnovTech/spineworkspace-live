import { ConsolePage, ModuleUnbound } from "@/components/console/module-page";

export const metadata = {
  title: "Entitlements — SpineWorkspace Platform",
};

/**
 * Entitlements: proposed management view with no bound contract yet.
 * It states the contract it needs and shows nothing else; see docs/operations/platform-management-coverage.md.
 */
export default function Page() {
  return (
    <ConsolePage route="/admin/entitlements" linkCurrent>
      <ModuleUnbound route="/admin/entitlements" />
    </ConsolePage>
  );
}
