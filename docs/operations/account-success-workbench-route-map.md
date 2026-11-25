# Account Success Workbench: reference route map

**Date:** 2026-11-25. **Decision:** ADR-2026-11-25-01, decision 8. The Workbench lives in `apps/web`; everything else
lives in `apps/platform`.

**Reference:** the Account Success Workbench of the Figma Make application (`figma-make-app`, archive
`SpinePlatform-main-2.zip`), 45 routes under `/account-success`. It is a **screen reference**, not a runtime: its
screens and information architecture carry over; its implementation (Payload users and `app-session` sign-in,
Payload task and document storage) does not. This map was built from `src/workbench/config.ts` in the
`SpineInnovTech/SpinePlatform` clone (`dd4c2c2`), which defines the same 45 routes. Check it against the archive
before treating any row as final.

**Reference status** (that app's inventory): Working = private tasks, documents, sign-in and the Connector
Marketplace catalog. Placeholder = renders an explicit not-connected state. Descriptive = fixed copy. The Human
Workbench and Twin home in that app's `src/App.tsx` are Simulated (fixture records shown as live) and are **not** a
reference.

## Workbench routes → `apps/web`

| # | Group | Screen | Reference route | Kind · owner | Reference status | Target in `apps/web` | Today in `apps/web` |
| ---: | --- | --- | --- | --- | --- | --- | --- |
| 1 | Workspace | Home | `/account-success` | home | Working | `/workspace/home` | exists |
| 2 | Workspace | My Work | `my-work` | tasks | Working | `/workspace/my-work` | exists |
| 3 | Workspace | Inbox | `inbox` | projection · Projection Service | Placeholder | `/workspace/inbox` | exists |
| 4 | Workspace | Tasks | `tasks` | tasks | Working | `/workspace/tasks` | exists |
| 5 | Workspace | My Queue | `queue` | tasks | Working | `/workspace/queue` | exists |
| 6 | Workspace | Approvals | `approvals` | projection · Governance | Placeholder | `/workspace/approvals` | exists |
| 7 | Workspace | Notifications | `notifications` | projection · Gateway | Placeholder | `/workspace/notifications` | exists |
| 8 | Workspace | Recent Work | `recent` | activity | Working | `/workspace/recent-work` | exists; `/workspace/recents` duplicates it |
| 9 | Workspace | Favorites | `favorites` | documents | Working | `/workspace/favorites` | exists |
| 10 | Account Success | Accounts | `accounts` | projection · Projection Service | Placeholder | `/domains/account-success/accounts` | view `cs-accounts` |
| 11 | Account Success | Follow-ups | `follow-ups` | projection · Projection Service | Placeholder | `/domains/account-success/follow-ups` | **missing** |
| 12 | Account Success | Account Health | `account-health` | projection · Projection Service | Placeholder | `/domains/account-success/account-health` | view `account-health` |
| 13 | Account Success | Renewals | `renewals` | projection · Projection Service | Placeholder | `/domains/account-success/renewals` | **missing** |
| 14 | Account Success | Success Plans | `success-plans` | projection · Projection Service | Placeholder | `/domains/account-success/success-plans` | view `success-plans` |
| 15 | Account Success | Risks & Escalations | `risks` | projection · Projection Service | Placeholder | `/domains/account-success/risks` | view `risk-register` (and `at-risk`) |
| 16 | Account Success | Contacts | `contacts` | projection · Projection Service | Placeholder | `/domains/account-success/contacts` | view `cs-contacts` |
| 17 | Account Success | Engagements | `engagements` | projection · Projection Service | Placeholder | `/domains/account-success/engagements` | view `engagement-log` |
| 18 | Account Success | Business Reviews | `business-reviews` | projection · Projection Service | Placeholder | `/domains/account-success/business-reviews` | **missing** |
| 19 | Account Success | Objectives | `objectives` | projection · Projection Service | Placeholder | `/domains/account-success/objectives` | view `strategic-objectives` |
| 20 | Account Success | Initiatives | `initiatives` | projection · Projection Service | Placeholder | `/domains/account-success/initiatives` | view `initiatives` |
| 21 | Account Success | Account 360 | `account-360` | projection · Projection Service | Placeholder | `/domains/account-success/account-360` | view `account-360`; also `/workspace/accounts/[accountId]` |
| 22 | Communications | Activity Feed | `communications` | projection · Integration Manager | Placeholder | `/workspace/communications/activity` | exists |
| 23 | Communications | Email | `email` | projection · Integration Manager | Placeholder | `/workspace/communications/email` | exists |
| 24 | Communications | Calendar | `calendar` | projection · Integration Manager | Placeholder | `/workspace/communications/calendar` | exists |
| 25 | Communications | Meetings | `meetings` | projection · Integration Manager | Placeholder | `/workspace/communications/meetings` | exists |
| 26 | Communications | Chat | `chat` | projection · Integration Manager | Placeholder | `/workspace/communications/chat` | exists |
| 27 | Communications | Calls | `calls` | projection · Integration Manager | Placeholder | `/workspace/communications/calls` | exists |
| 28 | Personal | Notes | `notes` | documents | Working | `/workspace/personal/notes` | exists |
| 29 | Personal | Knowledge Base | `knowledge` | projection · Agentic Memory | Placeholder | `/workspace/personal/knowledge` | exists |
| 30 | Personal | Brainstorming | `brainstorm` | documents | Working | `/workspace/personal/brainstorming` | exists |
| 31 | Personal | Canvas | `canvas` | canvas | Working | `/workspace/personal/canvas` | **missing** |
| 32 | Personal | Activity | `activity` | activity | Working | `/workspace/personal/activity` | exists |
| 33 | Your Twin | Twin Home | `twin` | twin | Placeholder (no execution authority) | `/workspace/twin` | exists |
| 34 | Your Twin | Proposals | `twin/proposals` | twin | Placeholder | `/workspace/twin/proposals` | **missing** |
| 35 | Your Twin | Memory & Continuity | `twin/memory` | twin | Placeholder | `/workspace/twin/memory` | **missing** |
| 42 | Utility | Set up your workspace | `onboarding` | onboarding | Working | `/onboarding` | exists (the only app that starts with onboarding) |
| 43 | Utility | Sign in | `login` | login | Working (email and password, Payload) | `/login` on One Auth (Neon Auth) | exists |
| 44 | Utility | Create an account | `signup` | signup | Working (Payload) | `/signup` on One Auth (Neon Auth) | exists |
| 45 | Utility | Account recovery | `recovery` | recovery | Placeholder | `/auth/forgot-password` | exists |

## Platform routes → `apps/platform`

The Workbench keeps one **Platform** link, shown only to organization founders and admins.

| # | Screen | Reference route | Reference status | Target in `apps/platform` | Today in `apps/web` (to move out) |
| ---: | --- | --- | --- | --- | --- |
| 36 | Platform Overview | `platform` | Descriptive | `/` (console home) | `/platform`, `/platform/[section]`, `/workspace/platform` |
| 37 | Host Connections | `hosts` | Descriptive | `/integrate/hosts` | `/workspace/host-environments` |
| 38 | Integrations | `integrations` | Descriptive; catalog Working | `/integrate`, `/integrate/marketplace` | `/marketplace`, `/workspace/ecosystem`, `/platform/ecosystem` |
| 39 | Capabilities | `capabilities` | Descriptive | `/capabilities` | `/workspace/spine-network` |
| 40 | Administration | `administration` | Working (read-only membership) | `/admin/members`, `/admin/organizations` | `/admin`, `/admin/[section]` |
| 41 | Settings | `settings` | Working (preferences) | Organization settings in `/admin/*` | **Stays split:** personal profile and preferences remain in `apps/web` (`/workspace/settings`, `/workspace/profile`), because members cannot open the Platform console |

## Gaps to close

1. **Missing in `apps/web` (7):** Follow-ups, Renewals, Business Reviews, Personal Canvas, Twin Proposals, Twin Memory & Continuity, and the `/domains/account-success/*` URLs that use the reference names.
2. **Naming drift:** `packages/workbench-config` names the Account Success views `cs-accounts`, `risk-register`, `cs-contacts`, `engagement-log`, `strategic-objectives`. Align ids and labels to the reference, keeping redirects from the old ids.
3. **Duplicates:** `/workspace/recents` and `/workspace/recent-work`.
4. **Move out:** the Platform rows above leave `apps/web`; their routes become redirects to `apps/platform`.
5. **No placeholder dressed as data:** every Placeholder row renders "Not connected" with its owner (Projection Service, Governance, Gateway, Integration Manager, Agentic Memory) until that owner's contract exists.
