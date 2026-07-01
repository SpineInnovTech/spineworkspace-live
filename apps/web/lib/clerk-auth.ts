/**
 * Backward-compatibility shim.
 *
 * Auth has migrated from Clerk to Stack Auth. The server-side auth helpers now
 * live in `lib/stack-auth.ts`; this module re-exports them so existing imports
 * of `@/lib/clerk-auth` keep working. Prefer importing from `@/lib/stack-auth`
 * in new code.
 */
export {
  getSession,
  requireAuth,
  requireUser,
  getUserRole,
  type Session,
} from "./stack-auth"
