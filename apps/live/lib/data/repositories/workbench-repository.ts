import type { WorkbenchItem } from "../types";
import { seedWorkbenchItems } from "../seed/workbench";

export interface WorkbenchRepository {
  listItems(): Promise<WorkbenchItem[]>;
}

class SeededWorkbenchRepository implements WorkbenchRepository {
  async listItems() {
    return seedWorkbenchItems;
  }
}

export const workbenchRepository: WorkbenchRepository = new SeededWorkbenchRepository();
