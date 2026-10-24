import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { WorkbenchCaptureGallery } from "@spineworkspace/design-system/components/workbench-capture-gallery";
import {
  currentWorkbenchCapture,
  WORKBENCH_VIEWS,
  type CurrentWorkbenchId,
} from "@/lib/workbench-screenshots";

/** Public presentation of captures from the routed product, never a second Workbench implementation. */
export function WorkbenchShowcase({
  views = WORKBENCH_VIEWS,
  priority = false,
}: {
  views?: readonly CurrentWorkbenchId[];
  priority?: boolean;
}) {
  return (
    <WorkbenchCaptureGallery captures={views.map(currentWorkbenchCapture)} priority={priority} />
  );
}

export function WorkbenchShowcaseLink() {
  return (
    <Link className="ws-story-link" href="/platform/workbench">
      Explore the Workbench
      <ArrowRight size={15} aria-hidden="true" />
    </Link>
  );
}
