# Account Success launch, authentication layout and disconnected Workbench

## Decision and scope

The founder explicitly selected **Account Success active; the other 15 solution doors Coming soon** on 2026-11-01. This supersedes the earlier all-domain marketing launch instruction for this batch. Account Success retains workspace entry, adds a capture of its actual dashboard component, and replaces paid pricing with a design-partner application. The other doors retain their headline and planned view list, with waitlist forms and no active capability/pricing sections. Existing authenticated domain access and legacy auth handoffs remain available.

Generic `/get-started` is a chooser, with one available solution and fifteen labeled waitlists. A specified coming-soon solution goes to its waitlist. Generic app signup continues to target My Work; Account Success entry preserves its domain. Business Operations maps intentionally to the registered `operations` projection; Founder defaults to `company-overview` and Personal to notes.

## Reproduced defects and repairs

- The standalone Neon SDK stylesheet inserted an unlayered Tailwind reset/utilities, overriding Web’s layered styles. At desktop width the signup title was 16px and the card fell below the hero. Importing the SDK’s supported Tailwind integration in the global stylesheet restores the responsive layout. Login uses the page’s heading and footer once. Release smoke measures card padding, heading size, flex direction and overflow at 1440px and 390px; it also checks generic signup context.
- An empty Account Success dashboard now shows a connection/setup prompt rather than empty charts and apparent create actions. Partial records show unavailable renewal values as a dash, and missing health scores show explanatory text instead of chart axes. Navigation-only quick actions say “View.” Missing risk records have an explicit state.
- The shared ribbon prioritizes three setup steps when the business profile is absent. Saved-action lookup failures share one retry banner while each action retains its existing authorization and pending-action checks. No failed lookup enables execution.
- The shell counts the filtered visible domain views, deduplicates aliases in its domain selector, uses registered default destinations, removes raw tenant/projection identifiers from the footer, and retains an inert/aria-hidden mobile copy while closed. Services and Product & Engineering labels now match their destinations. Context copy removes the Twin/sidebar contradiction, internal memory hostname and implementation prose, hides the empty evidence link, and distinguishes an idle Twin from prepared proposals.
- Interest forms reuse the existing contact service. Production’s exact, credential-less public-form origin allowlist now includes all 16 solution hosts, separately from app API origins. A form shows success only after the service explicitly accepts the request; failures preserve inputs. No new mailing service, wildcard CORS grant, credential grant or database migration is introduced.

## Local verification

- Web authority gate plus affected shell suites: **863 tests across 59 files passed**. Web TypeScript passed. The new dashboard, context rail, ribbon and shared shell tests are included in the required Web gate.
- Marketing: **467 unit tests across 20 files passed**; TypeScript passed.
- Shared Workbench configuration: **200 tests across 15 files passed**.
- Gateway public-form origin policy: **16 tests passed**, including every solution host, near-miss rejection and no credentials.
- Marketing browser regressions: **32 passed**. These exercise all 16 actual host rewrites, active/coming-soon entry, form failure/acceptance with intercepted responses, capture loading/enlargement, desktop/mobile overflow, keyboard navigation, and automated WCAG A/AA checks for the public routes and all solution pages. Intercepted submissions are not live contact-delivery proof.
- Fresh browser checks of local login and signup passed the release’s measured layout assertions at desktop/mobile widths. Generic signup’s sign-in link retained `/workspace/my-work` without an entry domain.
- Release entry/Web-gate contract tests: **8 passed**. Strict architecture and deployment policy passed. No publishing-on-push change was made.

CS Today and Account Health adapters were also inspected: both already have explicit empty states and preserve missing measures instead of inventing scores. This inspection does not establish authenticated live data availability.

## Capture provenance

`node scripts/capture-account-success-demo.mjs` renders the real Account Success dashboard component with Web’s actual global stylesheet in a local fixture harness. Only navigation and the data hook are stubbed; no production route or session bypass is added. Four explicitly illustrative accounts supply the demonstration. Desktop is 1440×900; mobile is 390×844. The browser asserts no page error or horizontal overflow and waits for chart animation before saving PNGs. Both images were visually reviewed. The published gallery labels them “Actual dashboard · Illustrative data” and states that they are not connected customer data.

Base source: `60fff384e1cf2d109bcdd3b79b4a2270869e7f88`, plus this reviewed batch. Exact SHA-256 input/output hashes:

| File | SHA-256 |
| --- | --- |
| `scripts/capture-account-success-demo.mjs` | `eff387a7eb153c5eb4b8c4a6f9879dae3eb9c8830a65d55b2efef45e8ad19de1` |
| `tests/visual/fixtures/account-success-demo.ts` | `1b6c497fe7189f1f3f0bd6c10b84dfe295bbb4158263862c613fc4e1a8712f20` |
| `apps/web/components/domain-views/account-success/dashboard.tsx` | `02e36d8eb0bc2034a767ab653d57142302ec771cf6e234acb30d8b913ab33eaf` |
| `apps/web/app/globals.css` | `1c9161ab5743ddb7b75825cfb63f05cc62a2f36963915c410345ccd855b6a4a3` |
| `apps/marketing/public/images/workbench/account-success/dashboard-current.png` | `d5aa4074b61c6edbbef397c07566cde0c79ac2f1a4823e1a48e9ed4be76e00a2` |
| `apps/marketing/public/images/workbench/account-success/dashboard-current-mobile.png` | `5a7110e9815b3398fd3d8b95750bab499a33c92fa55ee5b5f27bd6dad5399e1a` |

## Publication and authenticated acceptance boundary

These are source/local proofs. A fresh, isolated production signup was accepted by Neon and reached the verification-code screen. Email verification, workspace provisioning, signed-in navigation and returning-session acceptance remain pending the user’s code; no successful authenticated journey is claimed here. No live waitlist entry was submitted during testing.

Promote this batch through dev → staging → main after the final source CI gate, then use the existing protected production release for **gateway, web, marketing**, preserving Marketing-before-Web builds, coordinated activation and saved rollback versions/routes. This batch needs no domain ownership transfer or schema migration. Verify both frontend versions, all sixteen availability states, gateway form preflights and app auth layout after publication. Record release and authenticated outcomes on the promotion PR; source integration alone is not deployment completion.

Trace: SPINE-UI → SPINE-CTX → SPINE-VERIFY → SPINE-OPS.

## Search metadata follow-up before publication

The integrated functional batch passed CircleCI gate 439 and reached main in PR 744. Final review found that the Coming soon pages still exposed the earlier capability descriptions in search metadata, including Legal’s immutable-audit-trail claim. Production pipeline 398 was canceled before approval/publication. No new production version was activated.

All fifteen pending solutions now have Coming soon titles and waitlist descriptions; generic Get started metadata describes Account Success or a waitlist. Actual-host browser checks assert both title and description, and release smoke rejects stale launch titles. Account Success metadata is preserved. This is copy plus verification only; auth, Workbench behavior, gateway policy and capture inputs are unchanged.

Proof: Marketing’s 467 unit tests and typecheck passed; all 16 actual-host browser checks passed, including the new metadata assertions; five release-entry contracts passed. A new final source CI and protected publication are required for this corrected candidate. The fresh signup still awaits the user’s verification code.

## Guided onboarding and entry design follow-up

The founder identified the missing setup journey and requested designed signup/login/onboarding screens plus six delivery perspectives. The candidate now includes [guided onboarding and entry design](guided-onboarding-entry-design.md). The captures were regenerated and remained byte-identical; the input hashes above reflect the updated dashboard link and auth-scoped CSS. CI 450 passed the preceding metadata tree; final CI and production publication must cover this additional batch.
