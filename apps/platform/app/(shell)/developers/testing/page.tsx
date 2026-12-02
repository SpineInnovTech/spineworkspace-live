import { ConsolePage, ModuleUnbound } from "@/components/console/module-page";

export const metadata = {
  title: "Testing Center — SpineWorkspace Platform",
};

/**
 * Testing Center: proposed management view with no bound contract yet.
 * It states the contract it needs and shows nothing else; see docs/operations/platform-management-coverage.md.
 */
export default function Page() {
  return (
    <ConsolePage route="/developers/testing" linkCurrent>
      <ModuleUnbound route="/developers/testing" />
    </ConsolePage>
  );
}
