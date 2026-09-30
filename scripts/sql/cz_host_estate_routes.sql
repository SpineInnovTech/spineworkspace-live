INSERT INTO platform.capability_routes
  (route_id, tenant_id, workspace_id, capability_id, connection_binding_id,
   tool_or_action_name, transport, risk_class, requires_approval,
   allowed_roles, allowed_task_types, estimated_cost, latency_class, enabled)
VALUES
  ('cr_iw-customer-zero_devin_mcp_github_repo.read','iw-customer-zero','iw-customer-zero','repo.read','cnb_cz_devin_mcp_github','github.repo.read','mcp','read',false,ARRAY[]::TEXT[],ARRAY[]::TEXT[],NULL,NULL,TRUE),
  ('cr_iw-customer-zero_devin_mcp_github_repo.pr.read','iw-customer-zero','iw-customer-zero','repo.pr.read','cnb_cz_devin_mcp_github','github.repo.pr.read','mcp','read',false,ARRAY[]::TEXT[],ARRAY[]::TEXT[],NULL,NULL,TRUE)
ON CONFLICT (route_id) DO UPDATE SET
  enabled = TRUE,
  updated_at = now();
