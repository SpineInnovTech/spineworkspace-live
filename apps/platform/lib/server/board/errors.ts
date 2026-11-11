export class BoardStoreUnavailableError extends Error {
  constructor(message: string, readonly reason: "not_configured" | "unreachable") { super(message); this.name = "BoardStoreUnavailableError"; }
}
export class BoardOwnerError extends Error {
  constructor(message: string, readonly status: number) { super(message); this.name = "BoardOwnerError"; }
}
export class BoardNotFoundError extends Error {
  readonly status = 404;
  constructor(message: string) { super(message); this.name = "BoardNotFoundError"; }
}
export class BoardConflictError extends Error {
  readonly status = 409;
  constructor(message: string) { super(message); this.name = "BoardConflictError"; }
}
export class BoardBlockedError extends Error {
  readonly status = 409;
  constructor(message: string, readonly reason: string) { super(message); this.name = "BoardBlockedError"; }
}
