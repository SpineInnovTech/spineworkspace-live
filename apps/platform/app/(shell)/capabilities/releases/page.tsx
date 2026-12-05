import { ConsolePage, ModuleUnbound } from "@/components/console/module-page";

export const metadata = {
  title: "Release Manager — SpineWorkspace Platform",
};

/**
 * Release Manager: the catalogue lists it, no release record exists to serve.
 *
 * The route is real so the navigation entry resolves; the page states the contract it needs and shows nothing else.
 * This is the same honest-unavailable pattern as the other unbound management modules; see
 * docs/operations/platform-management-coverage.md.
 */
export default function Page() {
  return (
    <ConsolePage route="/capabilities/releases" linkCurrent>
      <ModuleUnbound route="/capabilities/releases" />
    </ConsolePage>
  );
}
