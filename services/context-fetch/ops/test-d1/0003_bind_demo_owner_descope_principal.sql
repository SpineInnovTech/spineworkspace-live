-- TEST LANE ONLY — integratewise-spine-test (a57dcbee-1fe6-4e10-bad7-f2a1283ca2a1).
-- Seeded UAT: bind the demo tenant owner to its real Descope identity in
-- project P3KImUawqbaEhUX8Ihoep2ojGTNt (test user owner@demo-uat-acme.example,
-- Descope user id U3KIod3JhSNoudyQxZmyTESVJwRJ).
--
-- Why: the seed provisioned the owner under the placeholder principal
-- `demo-uat-acme`. auth/me resolves tenants by email (works), but the
-- AuthorityResolver keys membership on tenant_users.id = JWT sub, so the live
-- owner session fell into auto-provision (which fails on test D1) →
-- PROJECTION_AUTHORITY_UNAVAILABLE. Scoped strictly to tenant-demo-uat-acme;
-- the tenant/workspace ids (derived from the placeholder at provisioning) are
-- unchanged. Idempotent: a second run matches 0 rows.
DELETE FROM active_work_context
  WHERE tenant_id = 'tenant-demo-uat-acme' AND user_id = 'U3KIod3JhSNoudyQxZmyTESVJwRJ'
    AND EXISTS (
      SELECT 1 FROM active_work_context
      WHERE tenant_id = 'tenant-demo-uat-acme' AND user_id = 'demo-uat-acme'
    );
UPDATE tenant_users SET id = 'U3KIod3JhSNoudyQxZmyTESVJwRJ', updated_at = datetime('now')
  WHERE tenant_id = 'tenant-demo-uat-acme' AND id = 'demo-uat-acme';
UPDATE active_work_context SET user_id = 'U3KIod3JhSNoudyQxZmyTESVJwRJ'
  WHERE tenant_id = 'tenant-demo-uat-acme' AND user_id = 'demo-uat-acme';
UPDATE decide_data SET owner = 'U3KIod3JhSNoudyQxZmyTESVJwRJ'
  WHERE tenant_id = 'tenant-demo-uat-acme' AND owner = 'demo-uat-acme';
UPDATE entity_spine SET owner_user_id = 'U3KIod3JhSNoudyQxZmyTESVJwRJ'
  WHERE tenant_id = 'tenant-demo-uat-acme' AND owner_user_id = 'demo-uat-acme';
UPDATE entity_spine SET attributes_json = replace(attributes_json, '"demo-uat-acme"', '"U3KIod3JhSNoudyQxZmyTESVJwRJ"')
  WHERE tenant_id = 'tenant-demo-uat-acme' AND instr(attributes_json, '"demo-uat-acme"') > 0;
UPDATE spine_entities SET
  metadata = replace(metadata, '"demo-uat-acme"', '"U3KIod3JhSNoudyQxZmyTESVJwRJ"'),
  data = replace(data, '"demo-uat-acme"', '"U3KIod3JhSNoudyQxZmyTESVJwRJ"')
  WHERE tenant_id = 'tenant-demo-uat-acme'
    AND (instr(metadata, '"demo-uat-acme"') > 0 OR instr(data, '"demo-uat-acme"') > 0);
