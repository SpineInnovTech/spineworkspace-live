'use client'

/**
 * The Twin is silent by default. PR #3 reserves contextual anchors in the
 * Workbench; the runtime may surface into them only when it has material value.
 */
export function TwinPlacement(_props: {
  surface?: string
  anchor?: string
  maxItems?: number
}) {
  return null
}
