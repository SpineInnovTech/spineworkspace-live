INSERT INTO spine.connection_binding
  (id, tenant_id, workspace_id, host, provider, transport, authorization_status,
   granted_scopes, capability_version, health, policy_refs, asset_ref)
VALUES
  ('cnb_cz_devin_mcp_devin','iw-customer-zero','iw-customer-zero','devin','devin','mcp','active',ARRAY['session.manage','automation.manage','knowledge.manage','schedule.manage','playbook.manage','codescan.manage','integration.list','mcp.install.read','repo.docs.ask'],'1','healthy',ARRAY['one-access.host'],'hei_iw-customer-zero_devin_mcp_server_devin'),
  ('cnb_cz_devin_mcp_github','iw-customer-zero','iw-customer-zero','devin','github','mcp','active',ARRAY['repo.read','repo.pr.read'],'1','healthy',ARRAY['one-access.host'],'hei_iw-customer-zero_devin_mcp_server_github'),
  ('cnb_cz_devin_mcp_customerio','iw-customer-zero','iw-customer-zero','devin','customer-io','mcp','active',ARRAY['messaging.campaign.manage','customer.profile.read'],'1','healthy',ARRAY['one-access.host'],'hei_iw-customer-zero_devin_mcp_server_customer-io'),
  ('cnb_cz_devin_mcp_mailerlite','iw-customer-zero','iw-customer-zero','devin','mailerlite','mcp','active',ARRAY['marketing.campaign.manage','marketing.subscriber.manage'],'1','healthy',ARRAY['one-access.host'],'hei_iw-customer-zero_devin_mcp_server_mailerlite')
ON CONFLICT (id) DO UPDATE SET
  authorization_status = EXCLUDED.authorization_status,
  granted_scopes = EXCLUDED.granted_scopes,
  health = EXCLUDED.health,
  asset_ref = EXCLUDED.asset_ref,
  updated_at = now();
