import { ConsolePage, ModuleUnbound } from "@/components/console/module-page";

export const metadata = {
  title: "Retrieval Testing — SpineWorkspace Platform",
};

/**
 * Retrieval Testing: proposed management view with no bound contract yet.
 * It states the contract it needs and shows nothing else; see docs/operations/platform-management-coverage.md.
 */
export default function Page() {
  return (
    <ConsolePage route="/context/retrieval-testing" linkCurrent>
      <ModuleUnbound route="/context/retrieval-testing" />
    </ConsolePage>
  );
}
