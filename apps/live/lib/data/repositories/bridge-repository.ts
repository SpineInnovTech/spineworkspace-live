import type { ContinuityLink } from "../types";
import { seedContinuityLinks } from "../seed/bridge";

export interface BridgeRepository {
  listLinks(): Promise<ContinuityLink[]>;
}

class SeededBridgeRepository implements BridgeRepository {
  async listLinks() {
    return seedContinuityLinks;
  }
}

export const bridgeRepository: BridgeRepository = new SeededBridgeRepository();
