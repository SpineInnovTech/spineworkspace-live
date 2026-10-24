import { WorkbenchCaptureGallery } from "@spineworkspace/design-system/components/workbench-capture-gallery";
import { currentWorkbenchCapture, type CurrentWorkbenchId } from "@/lib/workbench-screenshots";
/** Images captured from the actual frontend; no simulated dashboard or action execution. */
export function WorkbenchHeroPreview({ views = ["my-work", "account-success", "sales"], priority = false }: { views?: readonly CurrentWorkbenchId[]; priority?: boolean }) {
  return <WorkbenchCaptureGallery captures={views.map(currentWorkbenchCapture)} priority={priority} />;
}
