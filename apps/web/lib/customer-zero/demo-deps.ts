/**
 * Default (demo) activation dependencies.
 *
 * Wires the reference Nango adapter with a stub Nango client and an in-memory
 * Spine sink so the activation flow is runnable end-to-end without external
 * services. In production, build ActivationDeps with a real Nango client and the
 * real Spine ingestion sink instead.
 */

import type { ActivationDeps } from "./activation"
import { InMemorySpineSink } from "./activation"
import { NangoAdapter } from "./adapters/nango-adapter"
import { createStubNangoClient } from "./adapters/stub-nango-client"

export function createDemoActivationDeps(): ActivationDeps & { sink: InMemorySpineSink } {
  const sink = new InMemorySpineSink()
  const nango = new NangoAdapter(createStubNangoClient())
  return { adapters: [nango], sink }
}
