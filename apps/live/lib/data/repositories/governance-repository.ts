import type { ApprovalRequest } from "../types";
import { seedApprovals } from "../seed/approvals";

export interface GovernanceRepository {
  listApprovals(): Promise<ApprovalRequest[]>;
}

class SeededGovernanceRepository implements GovernanceRepository {
  async listApprovals() {
    return seedApprovals;
  }
}

export const governanceRepository: GovernanceRepository = new SeededGovernanceRepository();
