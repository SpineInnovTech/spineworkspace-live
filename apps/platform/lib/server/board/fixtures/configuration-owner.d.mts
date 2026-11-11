import type { DatabaseSync } from "node:sqlite";
export function createConfigurationOwnerFixture(): {
  raw: DatabaseSync;
  close(): void;
  dispatch(request: Request): Promise<Response>;
};
