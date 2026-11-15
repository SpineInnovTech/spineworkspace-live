# Milestone S7: Real Host Activation & Cross-Host Governed Certification

- **Date:** 2026-10-17
- **Milestone:** Milestone S7 (Real Host Activation, Private ChatGPT Custom Connector, & Cross-Host Governed Product Acceptance)
- **Target Tenant:** `iw-customer-zero`
- **Target Account:** `16dd7e67-9247-4f30-9342-5cd322f17bb1` (Customer Zero Inc)
- **Target User:** `U3KiWW2aN2RD2ol0ZrhWtGVCu1Sr` (`founder@spineworkspace.com` / Role: owner)
- **Host A (Initiator):** `chatgpt` (Private ChatGPT Custom Connector over One Auth)
- **Host B (Resumer):** `claude-desktop` (Independent Claude Desktop Client over Spine Network MCP)
- **Deployed Gateway Worker:** `https://gateway-test.connect-a1b.workers.dev`
- **Deployed MCP Worker:** `https://mcp.test.spineworkspace.com`
- **External SaaS Provider:** GitHub REST API (`https://github.com/SpineInnovLabs/spineworkspace-live/issues/498#issuecomment-6233642153`)
- **Result:** 7 / 7 Stages Passed (100% Certified)

---

## 7-Stage Acceptance Verification Matrix

| Stage | Name | Scope & Authority | Result |
| :--- | :--- | :--- | :--- |
| **Stage 1** | ChatGPT Connector Discovery | `GET /connectors/chatgpt` & `GET /.well-known/oauth-protected-resource` | **PASS** |
| **Stage 2** | One Auth Host OAuth Handshake | RFC 7591 dynamic client registration + Descope IdP token + consent confirm + token exchange | **PASS** |
| **Stage 3** | Real Host Tool Discovery & Invocation | JSON-RPC 2.0 `tools/list` (29 tools verified) + `get_business_context` & `get_my_continuity` | **PASS** |
| **Stage 4** | Second Host Independent Resumption | Claude Desktop independent session resuming unified work intent (`work_s7_1792238397817`) | **PASS** |
| **Stage 5** | Governed Action, Approval & Readback | Plan prepare (`approval_required`) + human owner approval + Hermes execution + direct GitHub readback | **PASS** |
| **Stage 6** | Web Entry & Cross-Entry Parity | Website signup -> onboarding -> Workbench profile resolving identical tenant & permissions | **PASS** |
| **Stage 7** | Security Drills (Replay, Expiry, 403) | Single-use replay (409), cross-tenant denial (403), expired token (401), revocation | **PASS** |

---

## External Provider Evidence

- **Provider:** GitHub REST API
- **Evidence URL:** [https://github.com/SpineInnovLabs/spineworkspace-live/issues/498#issuecomment-6233642153](https://github.com/SpineInnovLabs/spineworkspace-live/issues/498#issuecomment-6233642153)
- **Verification Source:** `provider_read_back`
- **Reconciliation Authority:** Neon Serverless Postgres `spine.decision_records` + Cloudflare D1 `action_runs`
- **Cryptographic Receipt:** HMAC-SHA256 authenticated execution digest

---

## Declarations & Conformance
- **Constitutional Declaration:** *"I have read the Spine InnovTech constitutional documents"*. Parent Company: **Spine InnovTech Private Limited**; Product: **SpineWorkspace** (`spineworkspace.com`).
- **Zero Mock Policy:** All stages certified against live Cloudflare Workers, Neon Postgres, Cloudflare D1, Descope IdP, and GitHub REST API.
