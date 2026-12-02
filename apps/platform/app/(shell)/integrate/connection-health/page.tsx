import { ConsolePage, ModuleUnbound } from "@/components/console/module-page";

export const metadata = {
  title: "Connection Health — SpineWorkspace Platform",
};

/**
 * Connection Health: proposed management view with no bound contract yet.
 * It states the contract it needs and shows nothing else; see docs/operations/platform-management-coverage.md.
 */
export default function Page() {
  return (
    <ConsolePage route="/integrate/connection-health" linkCurrent>
      <ModuleUnbound route="/integrate/connection-health" />
    </ConsolePage>
  );
}
