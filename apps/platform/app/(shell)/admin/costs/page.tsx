import { ConsolePage, ModuleUnbound } from "@/components/console/module-page";

export const metadata = {
  title: "Cost Management — SpineWorkspace Platform",
};

/**
 * Cost Management: proposed management view with no bound contract yet.
 * It states the contract it needs and shows nothing else; see docs/operations/platform-management-coverage.md.
 */
export default function Page() {
  return (
    <ConsolePage route="/admin/costs" linkCurrent>
      <ModuleUnbound route="/admin/costs" />
    </ConsolePage>
  );
}
