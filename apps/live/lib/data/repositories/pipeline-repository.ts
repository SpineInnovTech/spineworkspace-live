import type { PipelineRun } from "../types";
import { seedPipelineRuns } from "../seed/pipeline";

export interface PipelineRepository {
  listRuns(): Promise<PipelineRun[]>;
  getRunByConnection(connectionId: string): Promise<PipelineRun | undefined>;
}

class SeededPipelineRepository implements PipelineRepository {
  async listRuns() {
    return seedPipelineRuns;
  }
  async getRunByConnection(connectionId: string) {
    return seedPipelineRuns.find((r) => r.connectionId === connectionId);
  }
}

export const pipelineRepository: PipelineRepository = new SeededPipelineRepository();
