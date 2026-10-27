import { WorkbenchCaptureGallery } from "@/components/workbench/workbench-capture-gallery";
import { getFeaturedDemoCaptures } from "@/lib/demo-capture-manifest";

export function HomeHeroPreview() {
  return <WorkbenchCaptureGallery captures={getFeaturedDemoCaptures()} />;
}
