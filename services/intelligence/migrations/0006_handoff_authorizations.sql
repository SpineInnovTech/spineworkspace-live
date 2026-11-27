-- Governed execution authorization for host handoffs (2026-11-17).
--
-- One row per handoff package. It keeps apart the identities the governance
-- model distinguishes: the person who initiated the proposal, the verified
-- host that proposed it on that person's behalf (if any), the OAuth client
-- that submitted it, the host that will execute it and the person who
-- approved it. Human approval mints a short-lived, single-use authorization
-- bound to the exact action (SHA-256 over capabilities, executor, kind,
-- target and parameters). The host's claim consumes it; only the claimant may
-- report the outcome.
--
-- Separation of duties is enforced here as well as in the Gateway: the
-- approver can never be the initiator.
--
-- Additive and idempotent: CREATE ... IF NOT EXISTS only.

CREATE TABLE IF NOT EXISTS handoff_authorizations (
  package_id TEXT PRIMARY KEY,
  tenant_id TEXT NOT NULL,
  workspace_id TEXT,
  initiated_by_user_id TEXT NOT NULL,
  proposing_host_id TEXT,
  submitted_by_client_id TEXT,
  executing_host_id TEXT NOT NULL,
  capability_ids TEXT NOT NULL,
  action_target TEXT NOT NULL,
  action_sha256 TEXT NOT NULL,
  approval_mode TEXT NOT NULL CHECK (approval_mode IN ('human', 'auto_read')),
  approved_by_user_id TEXT,
  approved_at TEXT,
  authorization_id TEXT UNIQUE,
  authorization_expires_at TEXT,
  claimed_by TEXT,
  claimed_at TEXT,
  created_at TEXT NOT NULL,
  CHECK (approved_by_user_id IS NULL OR approved_by_user_id <> initiated_by_user_id),
  CHECK (approval_mode = 'auto_read' OR authorization_id IS NULL OR approved_by_user_id IS NOT NULL),
  CHECK (claimed_at IS NULL OR authorization_id IS NOT NULL)
);

CREATE INDEX IF NOT EXISTS idx_handoff_auth_tenant_created
  ON handoff_authorizations(tenant_id, created_at);
