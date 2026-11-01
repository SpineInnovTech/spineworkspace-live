import { WorkbenchCaptureGallery } from "@/components/workbench/workbench-capture-gallery";
import { LAUNCH_WORKBENCH_CAPTURES } from "@/lib/launch-workbench-captures";

export function HomeHeroPreview() {
  return (
    <section aria-label="Inside the Account Success workspace">
      <div className="border-b border-[#e4ebf3] px-5 py-5 sm:px-6">
        <h2 className="text-lg font-semibold text-[#122d4c]">Inside the Account Success workspace</h2>
        <p className="mt-1 text-sm leading-relaxed text-[#526479]">Explore the actual screens for account health, setup and source review. Sample data is shown throughout.</p>
      </div>
      <WorkbenchCaptureGallery captures={LAUNCH_WORKBENCH_CAPTURES} />
    </section>
  );
}
