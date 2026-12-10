# Launch marketing copy — 6 Dec 2026

Status: In progress. Source only. Not deployed.

## What changed

The public marketing app renders the founder launch pages:

- `/` homepage
- `/workspace`
- `/workspace/account-success`
- `/workspace/technical-account-success`
- `/platform`
- `/platform/twin`
- `/claude-and-chatgpt` (private alpha)
- `/pricing` (prices not published)
- `/security` (held)
- `/about`

Apex navigation is Spine Workspace, Spine Platform, Twin, Security, Pricing, About, Sign in, Book a pilot (`/contact?topic=pilot`).

## Claims

C1–C23 remain Unverified. A claim that cannot be shown is cut, not softened.

- Security does not state SSO, a credential vault, SOC 2, sign-in, or audit as done.
- Pricing has no bracketed amounts. Every plan price is "Talk to us".
- Example sections are labelled Example. No customer names.
- C10 blocks launch traffic. No host was published from this change.

## Proof

Python assertion over the marketing source (no vitest; dependencies are not installed):

- `PRODUCT_ROUTES` length is 73, equal to 71 explicit routes plus 2 reused public pages, with no duplicate literals.
- `/about` is a product route and is not an exact company redirect.
- The ten launch route modules import the launch page components.
- Launch copy contains the hero and doctrine lines, "not published yet", and `security@spineworkspace.com`.
- Launch copy does not contain `SOC 2`, bracketed prices, or the pipeline stage list.

`git diff --check` was run before the commit.

## Boundary

This does not prove live sign-in refusal, tenant isolation, or any claim in the register. Do not send traffic to spineworkspace.com on the strength of this commit.
