INSERT INTO spine.connection_binding
  (id, tenant_id, workspace_id, host, provider, transport, authorization_status,
   granted_scopes, capability_version, health, policy_refs)
VALUES
  ('cnb_cz_devin_host','iw-customer-zero','iw-customer-zero','devin','devin','mcp','active',ARRAY['connector.discover','action.execute','deployment.drift.verify'],'1','healthy',ARRAY['one-access.host']),
  ('cnb_cz_devin_github','iw-customer-zero','iw-customer-zero','devin','github','host_api','active',ARRAY['repo.read','repo.pr.read'],'1','healthy',ARRAY['one-access.host']),
  ('cnb_cz_devin_vercel','iw-customer-zero','iw-customer-zero','devin','vercel','host_api','active',ARRAY['infrastructure.inspect'],'1','healthy',ARRAY['one-access.host']),
  ('cnb_cz_devin_neon','iw-customer-zero','iw-customer-zero','devin','neon','host_api','active',ARRAY['db.branch.manage'],'1','healthy',ARRAY['one-access.host']),
  ('cnb_cz_devin_descope','iw-customer-zero','iw-customer-zero','devin','descope','host_api','active',ARRAY['identity.user.manage'],'1','healthy',ARRAY['one-access.host'])
ON CONFLICT (id) DO UPDATE SET
  authorization_status = EXCLUDED.authorization_status,
  granted_scopes = EXCLUDED.granted_scopes,
  health = EXCLUDED.health,
  capability_version = EXCLUDED.capability_version,
  updated_at = now();
