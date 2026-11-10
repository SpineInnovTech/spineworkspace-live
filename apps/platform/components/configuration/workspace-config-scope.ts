import type { BoardActorView, ConfigVersion } from "@/lib/board-client";

export type WorkspaceConfigScope = Pick<BoardActorView, "userId" | "tenantId" | "workspaceId"> & {
  permissions: readonly string[];
};

export function sameWorkspace(scope: WorkspaceConfigScope, version: Pick<ConfigVersion, "tenantId" | "workspaceId">): boolean {
  return version.tenantId === scope.tenantId && version.workspaceId === scope.workspaceId;
}

export function isScopeActor(scope: WorkspaceConfigScope, actor: BoardActorView | undefined): actor is BoardActorView {
  return actor !== undefined && actor.userId === scope.userId && sameWorkspace(scope, actor);
}
