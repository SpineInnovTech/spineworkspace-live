/**
 * @spineworkspace/service-projection
 * Projection assembly runtime service.
 */

import type { ContextFrame } from "@spineworkspace/context";
import { DOMAIN_WORKBENCH_MAP, type WorkbenchDomain } from "@spineworkspace/workbenches";

export function assembleProjection(frame: ContextFrame) {
  const domainSpec = DOMAIN_WORKBENCH_MAP[frame.domain as WorkbenchDomain];
  return {
    frame,
    title: domainSpec?.title ?? `${frame.domain} Workbench`,
    domain: frame.domain,
  };
}
