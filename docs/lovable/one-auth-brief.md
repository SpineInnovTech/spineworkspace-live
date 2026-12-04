# Lovable brief: One Auth experience

The Lovable MCP cannot be driven from this host: there is no OAuth user token and no API key in the vault (only
`LOVABLE_*` project ids for Account Success and Platform), and `tools/call` requires a real OAuth bearer. This brief is
written to be pasted into the Lovable chat, and its output is ported into `apps/one-auth` rather than deployed from
Lovable - identity must live in this monorepo.

## Paste this

Build a focused sign-in experience for **Spine Workspace One Auth** at `auth.spineworkspace.com`. React + Vite +
Tailwind + shadcn/ui. No database, no Supabase, no auth provider wiring - Clerk already handles authentication and this
surface only presents it.

Screens:
1. **Sign in** - centred card, product mark "Spine Workspace", subtitle "One place to sign in", primary button "Continue
   with Clerk", secondary link "Contact your administrator" (mailto), footnote "Authentication by Clerk. Authorization by
   One Access."
2. **Signed out** - confirmation card: "You are signed out of this application", button "Sign in again".
3. **Callback error** - "We could not complete sign-in", explanation that verification did not run, reference id field,
   button "Try again".

Rules:
- No email/password fields. No sign-up form. No social buttons beyond Clerk's own.
- Never render a tenant, role or organisation selector; that belongs to One Access after sign-in.
- Typography: Plus Jakarta Sans + JetBrains Mono. Tokens: ink `#0B1533`, paper `#F4F7FC`, accent `#1A5CFF`, line
  `#E2E8F2`, slate `#5E6785`.
- Accessible: visible focus rings, 4.5:1 contrast, 44px minimum target height, `aria-live` on the callback error.

## Porting rule

Take markup and styles only. Replace any Lovable auth helper with `lib/destinations.ts` and the redirect routes already
in `apps/one-auth`; Lovable's generated auth code must not ship.
