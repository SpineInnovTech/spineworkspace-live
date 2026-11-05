import type { BoardPermission } from "./types";

/**
 * The Board's route table, with the permission each route requires.
 *
 * This module is deliberately free of server-only imports so the invariant
 * "every route declares a permission" can be asserted in a unit test. The
 * dispatcher enforces the declaration centrally before a handler runs, so a
 * handler cannot be reached without a permission check.
 */

export type BoardAction =
  | "actor.read"
  | "overview.read"
  | "surface.read"
  | "configuration.list"
  | "configuration.draft.create"
  | "configuration.version.read"
  | "configuration.version.audit"
  | "configuration.version.validate"
  | "configuration.version.impact"
  | "configuration.version.activate"
  | "configuration.version.rollback"
  | "configuration.observe"
  | "connection.read";

export interface BoardRouteRule {
  method: "GET" | "POST";
  pattern: RegExp;
  permission: BoardPermission;
  action: BoardAction;
}

export const BOARD_ROUTE_RULES: readonly BoardRouteRule[] = [
  { method: "GET", pattern: /^actor$/, permission: "board.read", action: "actor.read" },
  { method: "GET", pattern: /^overview$/, permission: "board.read", action: "overview.read" },
  {
    method: "GET",
    pattern: /^surfaces\/(.+)$/,
    permission: "board.read",
    action: "surface.read",
  },
  {
    method: "GET",
    pattern: /^configuration$/,
    permission: "board.read",
    action: "configuration.list",
  },
  {
    method: "POST",
    pattern: /^configuration\/drafts$/,
    permission: "board.configure",
    action: "configuration.draft.create",
  },
  {
    method: "GET",
    pattern: /^configuration\/versions\/([^/]+)$/,
    permission: "board.read",
    action: "configuration.version.read",
  },
  {
    method: "GET",
    pattern: /^configuration\/versions\/([^/]+)\/audit$/,
    permission: "board.audit.read",
    action: "configuration.version.audit",
  },
  {
    method: "POST",
    pattern: /^configuration\/versions\/([^/]+)\/validate$/,
    permission: "board.configure",
    action: "configuration.version.validate",
  },
  {
    method: "GET",
    pattern: /^configuration\/versions\/([^/]+)\/impact$/,
    permission: "board.read",
    action: "configuration.version.impact",
  },
  {
    method: "POST",
    pattern: /^configuration\/versions\/([^/]+)\/activate$/,
    permission: "board.activate",
    action: "configuration.version.activate",
  },
  {
    method: "POST",
    pattern: /^configuration\/versions\/([^/]+)\/rollback$/,
    permission: "board.activate",
    action: "configuration.version.rollback",
  },
  {
    method: "POST",
    pattern: /^configuration\/observe$/,
    permission: "board.activate",
    action: "configuration.observe",
  },
  {
    method: "GET",
    pattern: /^connections\/([^/]+)$/,
    permission: "board.read",
    action: "connection.read",
  },
];

export interface MatchedRoute {
  rule: BoardRouteRule;
  params: string[];
}

export function matchBoardRoute(method: string, path: string): MatchedRoute | null {
  const normalized = method === "POST" ? "POST" : "GET";
  for (const rule of BOARD_ROUTE_RULES) {
    if (rule.method !== normalized) continue;
    const match = rule.pattern.exec(path);
    if (match) return { rule, params: match.slice(1) };
  }
  return null;
}
