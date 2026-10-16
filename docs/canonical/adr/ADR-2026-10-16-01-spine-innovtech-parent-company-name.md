# ADR-2026-10-16-01 — Parent company name is Spine InnovTech Private Limited

**Status:** ACCEPTED — 2026-10-16 (founder decision, verbatim direction recorded)

**Supersedes:** the *parent-company naming* established in
`ADR-2026-09-28-01` (SpineWorkspace identity consolidation) and restated in
`ADR-2026-09-04-04`. Those ADRs named the parent company **Spine InnovLabs**.
Everything else in `ADR-2026-09-28-01` — SpineWorkspace as the canonical
product/platform brand, the Spine hierarchy, orthography rule R18, the
code-identifier carve-out — is preserved unchanged.

## Context

The parent company / org name was recorded as **Spine InnovLabs** (ADR-2026-09-28-01,
founder direction 2026-09-30). The founder has since corrected this: the registered
firm is **Spine InnovTech Private Limited**. The dedicated SpineWorkspace product-site
work (branch `feat/marketing-product-site`, commit `6707055b1`) already shipped
"Spine InnovTech" and flagged the canon conflict as a pending founder decision. This
ADR resolves that conflict in favor of the marketing branch and corrects the canon.

"Spine InnovLabs" was never a live legal entity; it was an interim parent-org label.
No DNS, legal filing, or external commitment depends on the old name.

## Decision

**The parent company / org name is `Spine InnovTech Private Limited`.**

| Context | Canonical form |
| --- | --- |
| Legal entity / firm name | **Spine InnovTech Private Limited** |
| Display / brand reference (prose, nav, headings) | **Spine InnovTech** |
| Legal / copyright line | **© 2026 Spine InnovTech Private Limited. All rights reserved.** |
| Corporate marketing host | `spineinnovtech.spineworkspace.com` (unchanged) |

The product and platform remain **SpineWorkspace** (`spineworkspace.com`). The
relationship is unchanged: Spine InnovTech Private Limited is the parent company; the
platform beneath the product is SpineWorkspace itself.

**Retired:** `Spine InnovLabs` is superseded and must not be used as the parent
company name in canonical docs, product surfaces, marketing, or new agent output.

## Explicitly not changed

- **Product / platform brand.** SpineWorkspace remains canonical, with orthography
  rule R18 and the Spine hierarchy from ADR-2026-09-28-01 intact.
- **Domains.** `spineworkspace.com` (product) and `spineinnovtech.spineworkspace.com`
  (corporate) are unchanged. No new apex domain is introduced by this decision.
- **Code identifiers.** Package names (`@spineworkspace/*`), repo/service names, and
  the tenant slug `spineworkspace` are unaffected — "Spine InnovLabs" is a display
  name, not a code symbol.
- **Canon filename.** `00-SPINEWORKSPACE-SPINEINNOVLABS-CANON.md` keeps its filename;
  renaming it would break many cross-references. The corrected name lives in the
  document body, not the filename.
- **Historical ADRs and records.** Prior ADRs, session memory, and evidence that cite
  "Spine InnovLabs" are historical record and are left as written. Only live
  canonical/authority surfaces are corrected.

## Consequences

- Canon `00-SPINEWORKSPACE-SPINEINNOVLABS-CANON.md`, `AGENTS.md`, and `README.md` are
  corrected to "Spine InnovTech" / "Spine InnovTech Private Limited" in the same change
  as this ADR.
- `18-CANONICAL-GLOSSARY.md` and remaining lower-priority references (docs, marketing
  copy, config) are swept as a tracked mechanical follow-up — not blocking this ADR.
- The `feat/marketing-product-site` branch is now canon-aligned on the company name;
  it needs only the legal-line suffix "Private Limited" and a rebase onto current `dev`.
- The agent declaration string in `AGENTS.md` ("I have read the SpineInnovLabs
  constitutional documents") is updated to reference Spine InnovTech.
