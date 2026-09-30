/**
 * @spineworkspace/model-gateway — the canonical AI runtime adapter boundary.
 *
 * Canonical surfaces import ONLY this package (the port), never a concrete
 * runtime (GATE-13). The OmniRoute binding lives here and is swappable.
 */
export type {
  ToolCallerIdentity,
  ToolInvocationRequest,
  ToolInvocationResult,
  ToolRuntimePort,
  ToolRuntimePortFactory,
} from "./tool-runtime-port";

export { ToolRuntimeAdapter } from "./tool-runtime-adapter";
