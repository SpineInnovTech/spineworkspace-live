/**
 * Backward-compatibility shim.
 *
 * Auth has migrated from Clerk to Descope. The server-side auth helpers now
 * live in `lib/descope-auth.ts`; this module re-exports them so existing
 * imports of `@/lib/clerk-auth` keep working. Prefer importing from
 * `@/lib/descope-auth` in new code.
 */
export {
  getSession,
  requireAuth,
  requireUser,
  getUserRole,
  type Session,
} from "./descope-auth"
