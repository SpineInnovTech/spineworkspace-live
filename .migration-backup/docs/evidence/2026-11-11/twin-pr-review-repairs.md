# Twin PR review repairs — local evidence

This is local source and fixture evidence. No live provider, model inference, production mutation or new CI run was performed by these checks.

## Personal memory containment

The retained chat owner previously treated Personal context as unrestricted when no explicit role override existed. It consequently used the same `sw2-` tenant/workspace/principal container for Personal and business content. A new owner test reproduced provider recall before the repair.

The owner now permits the shared business-memory lane only for a verified selected business domain without an explicit domain-role restriction. Personal and missing-domain context never recall or capture that memory. Routing remains usable for user-supplied text and the workspace memory policy still controls disabled/read-only/read-write behavior in the permitted business lane.

Business memory begins in `sw3-business-`. The older potentially mixed `sw2-` namespace is not read, written, copied or deleted by this runtime. This is intentional containment until a dedicated Personal store and separately authorized migration can be designed; it is not a claim that Personal memory is implemented. Source search found only one retained caller of these scoped recall/capture helpers: chat, guarded in both directions.

This memory change does not resolve the separate canonical record-domain attribution gap. Existing explicit-domain restrictions on business evidence remain in force.

## Retained Web entry

The previous `/api/twin` route lacked the required expected-workspace header, sent unsupported enriched context, omitted assignment request keys, sent a nonempty signals body and invented a default confidence. The new fixture initially failed all five end-to-end cases on that route.

The repaired entry uses the real Gateway actor owner with the caller's session bearer, pins verified scope, validates strict retained DTOs and performs independent saved-plan readback. A request key is supplied and retained by the caller. Browser-origin, conflicting-reference and authority-shaped payload checks happen before inference. No profile, claim, onboarding cookie or local role is substituted for verified membership.

The new integration fixture uses actual signed Ed25519 JWT validation, Gateway routing/authority and Intelligence SQLite policy/proposal owners. The transport adapter connects those actual owners in-process. Identity keys, model transport/catalog and Pipeline observation data are synthetic; the identity verifier itself is not mocked. It exercises question/observation success, lost-readback retry without duplicate generation, forged JWT/current membership refusal, workspace drift and malformed authority input.

The unused exported Web hooks were also aligned with actual answer/observation types. They require captured scope before enabling requests, scope the cache, clear denied/foreign evidence and discard answers after selection changes. No frontend was rebuilt for this type/contract correction.

## Checks

- Intelligence owner: **25 passed**, including Personal/unselected refusal with no explicit role policy, preserved business recall/capture and fresh namespace format.
- Web: **14 passed** — five signed-JWT/SQLite integration cases, five retained route cases and four hook cases.
- Web and Intelligence typechecks passed; affected source lint passed.
- Platform Twin owner browser rerun: **9 groups passed**, zero page errors and external requests. [Receipt](twin-pr-review-browser.json). It uses synthetic browser identity/model/admission fixtures and does not replace the Web signed-JWT owner proof. The first rerun exposed a missing domain-role route in the loopback harness, not a production owner defect. The fixture now mounts the actual Gateway/Tenants SQLite adapter. A dedicated browser assertion expands the authority panel, verifies the current member’s Sales contributor evidence and absence of grant controls, and rejects unavailable evidence. The final run has no failed domain-role reads.

Changes remain bounded to the Twin reasoning entry and scoped memory lane. Existing store/approval behavior and canonical Work mapping are not claimed repaired by this tranche.
