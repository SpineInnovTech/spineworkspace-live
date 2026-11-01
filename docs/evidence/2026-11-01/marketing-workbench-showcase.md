# Actual Workbench screens on the product site

Date: 2026-11-01. Status: implemented and locally checked; publication pending.
Scope: homepage and Account Success product preview. Other solution doors retain
their Coming soon state. No product data or account settings were changed.

## Current-run audit

CloudBrowser activation failed because its session credential was not provisioned.
The founder authorized TinyFish as the fallback. The read-only public audit is
[TinyFish run 30f2deef](https://agent.tinyfish.ai/runs/30f2deef-7b5f-4d6e-ab0c-0918669919dd).
Separate Playwright captures of the same live pages were saved and visually
inspected; this report does not rely on historical screenshot files as audit proof.

| Step | Observed surface | Finding / health |
| --- | --- | --- |
| 1 | Production homepage, desktop and mobile | Recognizable application screenshots exist, but Sales is the lead view. The five tabs highlight other departments instead of the active Account Success launch. |
| 2 | Production Account Success page | No product screenshot is present. View-name tiles and decorative graphics do not show the operating experience. |
| 3 | Local candidate homepage and Account Success | Repaired: Account health, Workspace setup and Source review tabs show current implemented application screens, with sample-data captions before each image. |
| 4 | Candidate responsive and enlarged previews | Passed: genuine narrow-viewport images load on mobile; keyboard tab navigation, enlarged view and Escape dismissal work. The enlarged view retains the sample-data label. |

TinyFish described the homepage pictures as production-like. That appearance is
not evidence of live records: the existing catalog identifies them as historical
application captures with sample data. This distinction is retained in the repair.
TinyFish did not confirm the enlarged-view interaction; the local browser check did.

## What changed

The homepage now introduces the Account Success workspace using the same current
capture list as its solution page. Its smaller Workbench feature card shows the
actual setup screen instead of another Sales screenshot. The gallery places the
data qualification and explanation above the picture, where visitors can see them
before reading any metrics. Full view retains that qualification. Existing
keyboard controls, design-partner entry and Coming soon routing are preserved.

The three captures serve different purposes:

- **Account health:** the real dashboard component rendered with the existing
  illustrative account fixture. This is a component capture, not an authenticated
  customer workspace. A new workspace does not begin with these metrics.
- **Workspace setup:** the running application's actual `/workspace/setup` route,
  showing a sample organization and the profile → connection → first-data steps.
- **Source review:** the running application's actual `/workspace/approvals` route,
  showing a sample received record with reported provider, source ID, host and
  original fields. Pending review is explicitly separate from approved knowledge
  and canonical business-record import.

## Reproduction and provenance

Run with the repository toolchain and the local Web server on port 5131:

```sh
node scripts/capture-account-success-demo.mjs /tmp/spine-account-preview
node apps/marketing/scripts/capture-launch-workbench.mjs
```

The second command refuses non-local targets, intercepts source data with explicit
fixtures, blocks unrelated external requests and emits source hashes and screenshot
dimensions in `/tmp/spine-launch-workbench-captures/provenance.json`. It captures
1440×1000 desktop and 390×844 mobile screens. Only the development overlay is hidden;
product controls and data states are not altered. Inspect the captured files before
copying them into `apps/marketing/public/images/workbench/account-success/`.

The dashboard capture uses 1440×900 and 390×844 viewports. It was refreshed in this
run and matched the already reviewed source asset. No image generation or simulated
product interface is used.

Source file SHA-256 at capture:

| Source | SHA-256 |
| --- | --- |
| `apps/web/app/workspace/setup/page.tsx` | `6f1a8e033aa0e2f9d96a0b2caf34902028dfd5bc9e462fd07b88579eedf27bab` |
| `apps/web/components/workbenches/approvals-workbench.tsx` | `62b4657c55436f6b22a928080c3f75f1e759f6ccc50a46a51b0e84f0d658939a` |
| `apps/web/components/domain-views/account-success/dashboard.tsx` | `02e36d8eb0bc2034a767ab653d57142302ec771cf6e234acb30d8b913ab33eaf` |

## Checks and limits

- Marketing: 467 existing tests across 20 files passed; typecheck passed.
- Browser: 12 gallery states across both pages, all three views and desktop/mobile
  widths. All selected images load with the expected responsive source. No measured
  page overflow or browser exceptions. Keyboard selection and modal open/close pass.
- Scoped automated accessibility checks pass for the gallery's tabs and panel.
  This does not certify the entire site or the photographed application.
- Accepted current-run images and browser proof are under
  `/tmp/spine-marketing-showcase/`; source capture evidence is under
  `/tmp/spine-launch-workbench-captures/`.

These product pictures show implemented UI with sample records. They do not prove
a live host read, durable production receipt, human approval, provider execution,
or customer-data import. The separate authenticated Customer Zero acceptance and
post-publication checks remain required.

Trace: SPINE-UI → SPINE-VERIFY → SPINE-OPS.
