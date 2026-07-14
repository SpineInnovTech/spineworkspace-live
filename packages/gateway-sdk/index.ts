export {
  getUser,
  getOrganization,
  getUserRole,
  getConnectedApps,
  hydrateEntity360,
  searchMemory,
  addMemory,
} from "./client";

export type {
  GatewayUser,
  GatewayOrganization,
  GatewayUserRole,
  GatewayConnectedApp,
  GatewayEntity360,
  GatewayMemoryEntry,
} from "./types";
