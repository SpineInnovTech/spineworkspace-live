=== P0.6 release readiness audit ===
release_sha: 122bd8bdcf83f57e72e762fe570d4b02f109b85b
traceability_status: Release-ready
release_ready: true

PASS  local_certification_gates
PASS  gateway_deploy_bindings
PASS  preflight_freeze_populated
PASS  authorized_multi_source_plane
       categories: crm=managed support=managed communication=host
PASS  operator_template_confirmed
PASS  live_traces_c01_c10_c14
PASS  gap_register_no_blocking_unknown_conflicting
PASS  renewal_risk_loop_e2e

freeze proposed_value: ready=[host.type, host.installation_id, support.provider, support.connection_id, communication.provider, communication.artifact_id, crm.provider, crm.connection_id] blocked=[]
gap register: 0 blocking Unknown/Conflicting (P0: none)
live traces: C01=1 C10=1 C14=1
operator readiness: G45 static=PASS env=incomplete
