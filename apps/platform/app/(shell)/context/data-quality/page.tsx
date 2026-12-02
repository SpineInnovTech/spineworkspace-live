import { ConsolePage, ModuleUnbound } from "@/components/console/module-page";

export const metadata = {
  title: "Data Quality — SpineWorkspace Platform",
};

/**
 * Data Quality: proposed management view with no bound contract yet.
 * It states the contract it needs and shows nothing else; see docs/operations/platform-management-coverage.md.
 */
export default function Page() {
  return (
    <ConsolePage route="/context/data-quality" linkCurrent>
      <ModuleUnbound route="/context/data-quality" />
    </ConsolePage>
  );
}
