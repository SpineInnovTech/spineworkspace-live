import type { ActivationStage } from "../types";
import { seedActivationStages } from "../seed/activation";

export interface ActivationRepository {
  listStages(): Promise<ActivationStage[]>;
}

class SeededActivationRepository implements ActivationRepository {
  async listStages() {
    return seedActivationStages;
  }
}

export const activationRepository: ActivationRepository = new SeededActivationRepository();
