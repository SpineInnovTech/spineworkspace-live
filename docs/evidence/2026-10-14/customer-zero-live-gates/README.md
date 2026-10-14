# Customer Zero Live Acceptance Gates Evidence
**Date:** 2026-10-14  
**Tenant:** `iw-customer-zero`  
**Result:** 8/8 Acceptance Gates Passed  

## Gates Summary
| Gate | Name | Result | Key Evidence / Proof Target |
| :--- | :--- | :--- | :--- |
| **Gate A** | Descope IdP (One Auth) | PASS | User `U3KgYvIO7yItrBIiOfvIpgnUK4gg` in Descope `P3KImUawqbaEhUX8Ihoep2ojGTNt` |
| **Gate B** | D1 Membership | PASS | Active `owner` row in `tenant_users` (`integratewise-spine-test`) |
| **Gate C** | Host Estate Binding | PASS | Connected ChatGPT binding in `host_estate_reports` (29 tools) |
| **Gate D** | Live Capability Read | PASS | Direct Path A read (`ingestedToSpine: false`) |
| **Gate E** | Federated Projection | PASS | Multi-path Account 360 projection (Path A + Path B + Path C) |
| **Gate F** | Governed Execution | PASS | Hermes Route B dispatch + reconciliation (`reconciledToSpine: true`) |
| **Gate G** | Cross-Host Continuity | PASS | ChatGPT → Claude resume via SHA-256 state digest |
| **Gate H** | Security Fail-Closed | PASS | 4/4 security drills passed (401/403/404 fail-closed) |
