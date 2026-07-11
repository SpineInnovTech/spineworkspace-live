/**
 * lib/shared/loader.ts
 *
 * Application loader — orchestrates auth → spine → normalize → ready
 * for any independent application projection. Each app runs its own
 * loader sequence independently.
 */

import type { LoaderState, LoaderStage, SpinePayload, AuthSession } from "./types"
import { getAuthContract } from "./auth"
import { fetchSpine, normalizeSpinePayload, setCachedSpine } from "./spine"

export type LoaderCallback = (state: LoaderState) => void

const STAGE_MESSAGES: Record<LoaderStage, string> = {
  idle: "Ready",
  authenticating: "Verifying identity...",
  resolving_context: "Resolving your workspace...",
  fetching_spine: "Loading your data...",
  normalizing: "Preparing your experience...",
  ready: "Ready",
  error: "Something went wrong",
}

/**
 * Runs the full loader sequence for an app projection.
 * Calls onProgress on each stage transition.
 * Returns the Spine payload when complete.
 */
export async function runAppLoader(
  appId: string,
  onProgress: LoaderCallback
): Promise<{ session: AuthSession; spine: SpinePayload } | null> {
  function emit(stage: LoaderStage, progress: number, message?: string) {
    onProgress({ stage, progress, message: message ?? STAGE_MESSAGES[stage] })
  }

  emit("authenticating", 10)

  const auth = getAuthContract()

  try {
    const session = await auth.getSession()
    if (!session) {
      emit("error", 0, "Not authenticated")
      return null
    }

    emit("resolving_context", 35)

    const user = await auth.getUser()
    if (!user) {
      emit("error", 0, "User not found")
      return null
    }

    emit("fetching_spine", 60)

    const rawSpine = await fetchSpine({
      session,
      department: user.department,
      industry: user.industry,
      include: ["connectors", "features"],
    })

    emit("normalizing", 85)

    const spine = normalizeSpinePayload(rawSpine)
    setCachedSpine(user.id, appId, spine)

    emit("ready", 100)

    return { session, spine }
  } catch (err) {
    emit("error", 0, err instanceof Error ? err.message : "Loader failed")
    return null
  }
}
