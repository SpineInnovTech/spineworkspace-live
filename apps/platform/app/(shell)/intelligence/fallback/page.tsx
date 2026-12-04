import { ConsolePage, ModuleUnbound } from "@/components/console/module-page";

export const metadata = {
  title: "Fallback Policies — SpineWorkspace Platform",
};

/**
 * Fallback Policies: proposed management view with no bound contract yet.
 * It states the contract it needs and shows nothing else; see docs/operations/platform-management-coverage.md.
 */
export default function Page() {
  return (
    <ConsolePage route="/intelligence/fallback" linkCurrent>
      <ModuleUnbound route="/intelligence/fallback" />
    </ConsolePage>
  );
}
