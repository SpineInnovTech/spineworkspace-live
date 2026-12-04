import { ConsolePage, ModuleUnbound } from "@/components/console/module-page";

export const metadata = {
  title: "Normalizer Manager — SpineWorkspace Platform",
};

/**
 * Normalizer Manager: proposed management view with no bound contract yet.
 * It states the contract it needs and shows nothing else; see docs/operations/platform-management-coverage.md.
 */
export default function Page() {
  return (
    <ConsolePage route="/pipelines/normalizers" linkCurrent>
      <ModuleUnbound route="/pipelines/normalizers" />
    </ConsolePage>
  );
}
