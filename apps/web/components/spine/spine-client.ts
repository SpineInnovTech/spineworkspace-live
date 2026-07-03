/**
 * Spine client — minimal inert stub.
 * The original './spine/spine-client' module was never committed. The live
 * sidebar reads userName/role; everything else is absent until the real
 * gateway-backed client lands (reads go through /api/v1/workspace/*).
 */
export interface SpineState {
  userName?: string;
  role?: string;
  [key: string]: unknown;
}

export function useSpine(): SpineState {
  return {};
}
