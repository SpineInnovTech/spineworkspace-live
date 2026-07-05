# 14: Security

**Status**: Foundational | **Last Updated**: July 5, 2026

---

## Overview

Security in IntegrateWise is built on **Zero Trust**, **least privilege**, and **cryptographic proofs**. Every action is authenticated, authorized, and audited.

---

## 1. Responsibilities

The Security subsystem owns:

- **Authentication**: JWT, OAuth 2.0, SSO (Okta, Auth0)
- **Authorization**: Role-based (RBAC) and attribute-based (ABAC)
- **Encryption**: Data at rest (AES-256) and in transit (TLS 1.3)
- **Secrets Management**: API keys, credentials, tokens
- **Audit Logging**: Every action logged with attribution
- **Threat Detection**: Suspicious patterns, rate limiting
- **Compliance**: GDPR, SOC 2, HIPAA, CCPA

---

## 2. Authentication

### JWT (API & Internal)
```
Header: { alg: "RS256", kid: "key-id" }
Payload: {
  iss: "https://integratewise.com",
  sub: "usr_alice@acme.com",
  aud: "integratewise",
  iat: 1720185600,
  exp: 1720189200,
  scope: "read:spine write:capability"
}
Signature: RS256(header.payload, private_key)
```

### OAuth 2.0 (User Login)
```
1. User clicks "Sign In with Google"
2. Redirect to auth provider
3. User authenticates
4. Provider returns auth_code
5. Exchange auth_code for JWT
6. Store JWT in secure cookie
7. Use JWT for all API requests
```

### SSO (Enterprise)
```
SAML 2.0 or OpenID Connect:
1. User navigates to login page
2. Detect tenant domain (acme.com)
3. Redirect to Okta SAML IdP
4. User authenticates at Okta
5. Okta returns SAML assertion
6. Exchange for IntegrateWise JWT
7. User logged in to workspace
```

---

## 3. Authorization (RBAC + ABAC)

### Role-Based Access Control
```json
{
  "role": "sales-manager",
  "permissions": [
    "read:all_deals",
    "write:assigned_deals",
    "approve:deals_under_500k",
    "create:task",
    "delete:own_tasks"
  ]
}
```

### Attribute-Based Access Control
```json
{
  "attribute": "deal.region == user.region",
  "action": "read:deal",
  "effect": "allow"
}
{
  "attribute": "deal.value > 500000",
  "action": "close:deal",
  "effect": "require_approval"
}
```

### Workspace Roles
- **Owner**: Full control, billing, member management
- **Manager**: Create/edit entities, approve actions
- **Member**: Read/write assigned entities
- **Viewer**: Read-only access
- **Analyst**: Read-only, deep analytics
- **Integration**: API-only access (Connectors, Webhooks)

---

## 4. Encryption

### Data at Rest
- **Database**: AES-256 encryption at storage layer
- **Sensitive Fields**: SSN, credit card → encrypted in Spine
- **Backups**: Encrypted, stored in separate region
- **Secrets Vault**: API keys encrypted with master key

### Data in Transit
- **TLS 1.3**: All HTTP connections
- **Certificate Pinning**: For mobile apps
- **End-to-End**: E2E encryption for Twin ↔ Spine (optional, for HIPAA)

---

## 5. Secrets Management

```json
{
  "id": "secret_salesforce-oauth",
  "type": "oauth_credentials",
  "provider": "salesforce",
  "encrypted_value": "...",
  "createdBy": "usr_admin",
  "rotatedAt": "2024-07-05T00:00:00Z",
  "expiresAt": "2024-08-05T00:00:00Z",
  "auditLog": [
    { "action": "accessed", "by": "con_salesforce-prod", "timestamp": "..." }
  ]
}
```

Secrets are:
- Encrypted in vault
- Rotated automatically (90-day TTL)
- Accessed via secure SDK only
- Never logged or exposed in errors
- Audit trail of all access

---

## 6. APIs

```
POST /auth/login
  input: { email, password }
  output: { jwt, user: {...} }

POST /auth/oauth/authorize
  input: { provider: "google|github|okta", redirect_uri }
  output: { auth_url }

POST /auth/oauth/callback
  input: { code, state }
  output: { jwt, user: {...} }

POST /auth/logout
  output: { logged_out: true }

GET /auth/me
  output: { id, email, role, permissions, workspace_id }

POST /secrets/{secret_id}/access
  input: { purpose: "connector_sync|capability_invoke" }
  output: { value: "***" }

GET /audit
  input: { filter?: "user_id|entity_id|action", date_range?: {...} }
  output: { events: [{timestamp, actor, action, entity, status}...] }
```

---

## 7. Rate Limiting & Threat Detection

- **API Rate Limiting**: 1000 req/min per API key
- **Login Attempts**: 5 failed attempts → lockout 15 min
- **Suspicious Activity**: GeoIP mismatch, impossible travel
- **DDoS Protection**: Cloudflare WAF, IP reputation

---

## 8. Compliance Hooks

### GDPR
- **Right to Be Forgotten**: Cascade delete user data + audit trail
- **Data Portability**: Export user data in standard format
- **Consent Management**: Track user consent per action
- **Data Processing Agreement (DPA)**: Signed template

### HIPAA
- **Audit Trail**: Immutable, comprehensive logging
- **Access Controls**: Granular, role-based
- **Encryption**: Data at rest + in transit (TLS 1.3)
- **Business Associate Agreement (BAA)**: Required

### SOC 2
- **Type II Audit**: Annual third-party audit
- **Security Monitoring**: 24/7 logging and alerting
- **Incident Response**: SLA-based response/remediation
- **Change Management**: All deployments tracked + approved

### CCPA
- **Data Inventory**: Know what personal data is stored
- **Opt-Out**: Users can request data deletion
- **Breach Notification**: 30-day notification requirement

---

## 9. Incident Response

```
1. Detect anomaly (rate limiting, audit log spike)
2. Alert Security team (Slack, PagerDuty)
3. Isolate affected resources
4. Investigate root cause
5. Remediate
6. Post-mortem (document learnings)
7. Notify customers (if data breach)
```

---

## 10. Secrets Rotation

- **API Keys**: 90-day rotation
- **OAuth Tokens**: Provider-managed (Salesforce, HubSpot, etc.)
- **Database Passwords**: 180-day rotation
- **TLS Certificates**: 30-day pre-expiry renewal

---

## Cross-References

- **[Deployment](15-DEPLOYMENT.md)**: Infrastructure security
- **[Observability](16-OBSERVABILITY.md)**: Audit logging
- **[Governance Engine](09-GOVERNANCE-ENGINE.md)**: Authorization integration
