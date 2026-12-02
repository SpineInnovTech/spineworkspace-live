# One Auth candidate

ADR-2026-12-02-04: Clerk is canonical. This branch is a source scaffold, not a release. The Clerk UI signs in/up and the server attempts a real Gateway actor read. No tenant or role is inferred from Clerk or URL parameters. No launcher grants, session cookie, onboarding writes or hostname claims are implemented. Both Worker environments intentionally have no routes; a test host and trusted Clerk authorized party must be approved before deployment. Never pass raw credentials through chat or URL parameters.

Before merging: regenerate pnpm-lock.yaml with the repository pin; verify Clerk/Next/OpenNext compatibility, configure Clerk via approved secret bindings, test locally, integrate packages/session and switch-context only after authoritative actor/entitlement mapping, add registered build targets, prove onboarding and logout, and complete the independent release validators. Legacy Neon compatibility is untouched.
