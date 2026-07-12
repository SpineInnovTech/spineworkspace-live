import type { TwinInsight } from "../types";
import { seedTwinInsights } from "../seed/twin";

export interface TwinRepository {
  listInsights(): Promise<TwinInsight[]>;
}

class SeededTwinRepository implements TwinRepository {
  async listInsights() {
    return seedTwinInsights;
  }
}

export const twinRepository: TwinRepository = new SeededTwinRepository();
