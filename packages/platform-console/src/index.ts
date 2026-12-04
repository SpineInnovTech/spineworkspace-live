/**
 * `@spineworkspace/platform-console` — the headless control-plane read model.
 *
 * Consumers: the Platform Console, Admin, and any externally built console. Nothing here imports a framework, a route
 * or a session, so a client is free to be a Worker, a static export or a Lovable build without changing the facts it
 * renders.
 */
export {
  readControlPlane,
  type CapabilityRecord,
  type ControlPlaneInput,
  type ControlPlaneRead,
  type EstateRung,
  type Figure,
  type FigureState,
  type HostRecord,
  type McpServerRecord,
  type PanelRow,
  type ServiceRecord,
  type ServiceSummary,
} from "./control-plane";
