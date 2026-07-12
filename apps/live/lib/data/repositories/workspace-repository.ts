import type { Workspace, WorkspaceProfile } from "../types";
import { seedProfile, seedWorkspace } from "../seed/workspace";

export interface WorkspaceRepository {
  getWorkspace(): Promise<Workspace>;
  getProfile(): Promise<WorkspaceProfile>;
}

class SeededWorkspaceRepository implements WorkspaceRepository {
  async getWorkspace() {
    return seedWorkspace;
  }
  async getProfile() {
    return seedProfile;
  }
}

export const workspaceRepository: WorkspaceRepository = new SeededWorkspaceRepository();
