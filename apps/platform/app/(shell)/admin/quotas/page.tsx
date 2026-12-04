import { ConsolePage, ModuleUnbound } from "@/components/console/module-page";

export const metadata = {
  title: "Quotas — SpineWorkspace Platform",
};

/**
 * Quotas: proposed management view with no bound contract yet.
 * It states the contract it needs and shows nothing else; see docs/operations/platform-management-coverage.md.
 */
export default function Page() {
  return (
    <ConsolePage route="/admin/quotas" linkCurrent>
      <ModuleUnbound route="/admin/quotas" />
    </ConsolePage>
  );
}
