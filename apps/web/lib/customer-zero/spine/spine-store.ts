/**
 * In-memory Entity360Store — used in activation, tests, and the demo path.
 *
 * Production will back this with D1 / Cloudflare KV projections. The store is
 * intentionally simple: it holds AccountEntity360 objects keyed by entityId and
 * supports the three lookups the CS Workbench and Twin need.
 */

import type { AccountEntity360, Entity360Store } from "./entity360"

export class InMemoryEntity360Store implements Entity360Store {
  private readonly accounts = new Map<string, AccountEntity360>()

  // -- Writes (used by ingestion pipeline only) -------------------------------

  upsert(account: AccountEntity360): void {
    this.accounts.set(account.entityId, account)
  }

  // -- Entity360Store reads --------------------------------------------------

  getAccount(entityId: string): AccountEntity360 | undefined {
    return this.accounts.get(entityId)
  }

  listAccounts(workspaceId: string): AccountEntity360[] {
    const out: AccountEntity360[] = []
    for (const account of this.accounts.values()) {
      if (account.workspaceId === workspaceId) out.push(account)
    }
    return out
  }

  findAccountByKey(
    workspaceId: string,
    key: string,
    value: string,
  ): AccountEntity360 | undefined {
    for (const account of this.accounts.values()) {
      if (account.workspaceId === workspaceId && account.resolutionKeys[key] === value) {
        return account
      }
    }
    return undefined
  }

  // -- Convenience -----------------------------------------------------------

  size(): number {
    return this.accounts.size
  }

  clear(): void {
    this.accounts.clear()
  }
}
