export type BoardScope = { tenantId: string; workspaceId: string; userId: string };

export const BOARD_SCOPE_HEADER = "x-platform-board-scope";

export function boardScopeKey({ tenantId, workspaceId, userId }: BoardScope): string {
  return encodeURIComponent(JSON.stringify([tenantId, workspaceId, userId]));
}
