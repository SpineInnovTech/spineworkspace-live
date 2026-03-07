# Supabase Auth Configuration Audit (Production)

Project: `hrrbciljsqxnmuwwnrnt`  
Environment: `main / production`  
Date: 2026-03-07

This document captures the current Supabase Auth state for IntegrateWise and the required wiring actions for production readiness.

---

## 1) Users

Dashboard: [Users](https://supabase.com/dashboard/project/hrrbciljsqxnmuwwnrnt/auth/users)

- Total users: ~10
- Identity fields: `id` (UUID), `email`, `display_name`, `phone`
- Known key accounts: `connect@integratewise.co`, `demo@integratewise.co`, `nirmpapri@gmail.com`

### Wiring decision

- Use `auth.users.id` (UUID) as FK across domain tables.
- Use `email` as lookup/login identifier only.

---

## 2) Sign-In / Providers

Dashboard: [Providers](https://supabase.com/dashboard/project/hrrbciljsqxnmuwwnrnt/auth/providers)

### User signup settings

- Allow new users to sign up: ON
- Allow manual linking: OFF
- Allow anonymous sign-ins: OFF
- Confirm email: OFF

### Provider status

- Enabled: Email, GitHub, Google, Bitbucket
- Disabled: Phone, SAML, all other providers

### Wiring decision

- Auth surface = Email + GitHub + Google + Bitbucket.
- Since email confirmation is OFF, signup yields immediate login session.

---

## 3) Sessions

Dashboard: [Sessions](https://supabase.com/dashboard/project/hrrbciljsqxnmuwwnrnt/auth/sessions)

- Compromised refresh token revoke: ON
- Refresh token reuse interval: 10s
- Single session per user: OFF
- Time-box duration: 86400h
- Inactivity timeout: 86400h

### Wiring decision

- Sessions are effectively long-lived.
- Replay protection is active.
- Multi-device use is allowed.

---

## 4) Rate Limits

Dashboard: [Rate Limits](https://supabase.com/dashboard/project/hrrbciljsqxnmuwwnrnt/auth/rate-limits)

- Emails: 2/hour (built-in SMTP cap)
- SMS: 30/hour (phone disabled)
- Token refresh: 150/5 min/IP (1800/hour)
- OTP/magic-link verification: 30/5 min/IP (360/hour)
- Sign-up/sign-in: 30/5 min/IP (360/hour)

### Wiring decision

- Token refresh limits are currently acceptable.
- Built-in SMTP cap (2/hour) is a production blocker for email auth flows.

---

## 5) MFA

Dashboard: [MFA](https://supabase.com/dashboard/project/hrrbciljsqxnmuwwnrnt/auth/mfa)

- TOTP: OFF
- Phone MFA: OFF
- AAL1 session duration limit: OFF

### Wiring decision

- MFA is currently disabled for all users.
- For admin/sensitive actions, enable TOTP and enforce AAL2 on protected routes.

---

## 6) URL Configuration

Dashboard: [URL Configuration](https://supabase.com/dashboard/project/hrrbciljsqxnmuwwnrnt/auth/url-configuration)

- Site URL: `https://integratewise.ai`
- Allowed redirects: `https://integratewise.ai`, `https://www.integratewise.ai`

### Wiring decision

- Add `https://app.integratewise.ai` and local/dev callbacks as needed.
- Consider wildcard redirect for controlled subdomain flows.

---

## 7) Attack Protection

Dashboard: [Protection](https://supabase.com/dashboard/project/hrrbciljsqxnmuwwnrnt/auth/protection)

- Captcha: OFF
- Leaked password prevention: ON

### Wiring decision

- Keep leaked-password checks enabled.
- Enable captcha if abuse/fraud signals rise.

---

## 8) Auth Hooks

Dashboard: [Hooks](https://supabase.com/dashboard/project/hrrbciljsqxnmuwwnrnt/auth/hooks)

- Configured hooks: none

### Wiring decision

- Add first-login provisioning hook (workspace/org bootstrap, claims sync).

---

## 9) Audit Logs

Dashboard: [Audit Logs](https://supabase.com/dashboard/project/hrrbciljsqxnmuwwnrnt/auth/audit-logs)

- Write auth logs to DB: ON
- Table: `audit_log_entries`

### Wiring decision

- Build security/admin observability using `audit_log_entries`.

---

## 10) Performance

Dashboard: [Performance](https://supabase.com/dashboard/project/hrrbciljsqxnmuwwnrnt/auth/performance)

- Request timeout: 10s
- DB connection strategy: Absolute
- Max auth DB connections: 10 / 60

### Wiring decision

- Current scale is acceptable.
- Re-evaluate for percentage-based allocation as usage grows.

---

## 11) Email Notifications / SMTP

Dashboard: [Templates](https://supabase.com/dashboard/project/hrrbciljsqxnmuwwnrnt/auth/templates)

- SMTP mode: Supabase built-in (not production-grade for scale)
- Full default auth + security templates present

### Wiring decision (critical)

- Move to custom SMTP (Resend/SendGrid/Postmark) before production scale.

---

## RLS Policy Audit

Dashboard: [Policies](https://supabase.com/dashboard/project/hrrbciljsqxnmuwwnrnt/auth/policies)

### Tables with policies

- `brainstorm_insights`, `campaigns`, `clients`, `content_library`, `daily_insights`, `data_source_sync`, `deals`, `lead_activities`, `leads`, `opportunities`, `products`, `projects`, `revenue`, `revenue_transactions`, `services`, `subscriptions`, `webhooks`

### Tables with RLS enabled but no policies

- `activities`, `business_goals`, `calendar_events`, `chat_channels`, `chat_integrations`, `chat_messages`, `chat_users`, `client_engagements`, `client_projects`, `company_values`, `conversion_funnel`, `deployments`, `form_submissions`, `goal_progress_log`, `hubspot_sync_log`, `kv_store_e3b03387`, `metrics`, `page_views`, `project_milestones`, `roi_tracking`, `session_notes`, `sessions`, `tasks`, `tools_registry`, `webhook_notifications`, `webhook_scheduler_config`, `website_forms`, `website_pages`, `website_visitors`

### High-risk note

- Several tables currently use public-wide allow policies (anon + authenticated scope). For multi-tenant production, these must be narrowed to `auth.uid()` and/or tenant/workspace IDs.

---

## Priority Action Plan

### P0 (immediate blockers)

1. Configure custom SMTP (remove 2 emails/hour bottleneck).
2. Add required redirect URLs for app + local/dev callbacks.
3. Replace public-wide table policies with tenant/user-scoped RLS.

### P1 (security hardening)

1. Enable TOTP MFA for admin/high-privilege roles.
2. Add first-login provisioning hook and claims synchronization.
3. Define session timeout policy (inactivity + max lifetime) for production.

### P2 (operational improvements)

1. Add auth audit dashboards from `audit_log_entries`.
2. Evaluate captcha rollout policy.
3. Revisit auth DB connection strategy as traffic increases.

---

## Recommended Baseline for IntegrateWise

- Keep social + email providers as-is.
- Turn ON email confirmation for production self-serve flows (or implement controlled invite strategy).
- Enforce strict tenant-scoped RLS across all business data tables.
- Enable MFA for privileged routes and admin surfaces.
- Keep compromised refresh token detection enabled.

