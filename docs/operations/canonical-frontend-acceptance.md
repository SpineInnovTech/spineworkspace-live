# Canonical frontend acceptance matrix

PR [#909](https://github.com/SpineInnovTech/spineworkspace-live/pull/909), base `e36329e23`, branch `claude/great-ptolemy-0lp047`. Source design reference: Make version 29 (`1998bb799`), 31 public routes, 59 baseline screens plus Registry Retry. The accepted local Marketplace checkpoint `bfabfeb2f` and its documentation parent `101611334` were not recoverable from the new checkout or the available exports. This implementation and tracker are reconstructed from the prior implementation evidence; they do not restore those Git objects.

## Public route parity

The paths below are design requirements, not a claim that every destination has been implemented or verified. Keep working route aliases and authorized account handoffs.

| Approved routes | Canonical owner or candidate | Remaining acceptance |
| --- | --- | --- |
| `/` | Marketing `UxPilotHome` with approved hero and shared `ProductFrame` | Remaining body and artwork parity |
| `/platform` | Existing marketing route | Capability hierarchy and artwork |
| `/platform/integration`, `/platform/spine-fabric`, `/platform/memory-continuity` | `/connections`, `/platform/fabric`, `/insights/continuity-handoff` | Dedicated approved paths, aliases and content |
| `/platform/intelligence`, `/platform/governance`, `/platform/operations` | `/platform/twin`, `/platform/runtime`, `/security` | Dedicated paths and governance/customer/operator boundaries |
| `/workspace`, `/workspace/application-mode`, `/workspace/canvas-mode`, `/workspace/custom`, `/workspace/domains` | `/product`, `/platform/workbench`, `/domains` | Five public paths and all domain doors; `/product` remains a compatibility destination |
| `/solutions`, `/solutions/business-intelligence`, `/solutions/enterprise-integration`, `/solutions/enterprise-ai`, `/solutions/data-context`, `/solutions/business-automation`, `/solutions/continuity` | `/solutions` and dynamic solution routes | Confirm every approved slug and preserve existing domain doors |
| `/marketplace` | Marketing public discovery using pinned publisher artifacts | Discovery only; no org-level install controls or Gateway read |
| `/developers`, `/developers/mcp` | Marketing with existing API and MCP documentation links | External docs publication and independent SDK/MCP use not proven |
| `/security`, `/pricing`, `/faq`, `/contact` | Existing Marketing routes | Copy, price claims, and honest form submission behavior |
| `/about`, `/proof` | `/why`, `/demo`, `/insights` | Company attribution and clear separation of design and observed outcomes |
| `/login`, `/signup` | Existing Web handoffs | Preserve scoped entry; do not connect interactive One Auth |
| `/docs` (additional requirement) | Existing `apps/docs` publication | Confirm canonical destination and links |

## Design frames and owner paths

Route mappings are reuse targets, not runtime receipts. Do not publish operator screens through marketing, customer navigation, or search.

| Frame IDs | Existing owner or reuse target |
| --- | --- |
| `marketing`, `18802` | Marketing home and mobile navigation |
| `14231`, `14735`, `15436` | Platform, how it works, schema and existing docs |
| `16045`, `16458`, `17125` | Solutions, Twin, connections |
| `17755`, `18437`, `18925` | Pricing, contact, Workspace |
| `18146`, `18326` | Existing account entry and onboarding |
| `2`, `18471`, `19204`, `43017` | Platform control plane, Overview, Readiness, Usage |
| `3556`, `11700`, `12347`, `12822`, `29206` | Intelligence, Twin, Agentic Home and existing gateway-facing routes |
| `1140`, `23138`, `22312` | Integration Manager and Connected AI Hosts |
| `1767`, `24630` | Integration Console, routes, mappings and pipelines |
| `19705`, `20388` | Connector and MCP Marketplaces |
| `20902`, `21634` | Extensions and skills packages |
| `4164`, `23658`, `24138` | Activation and configuration |
| `2283` | API Management |
| `2910`, `28779` | MCP Management and Capability Fabric/Pool |
| `26321`, `26925`, `27508` | Fabric records, bundles and files |
| `25150`, `28101` | Memory and continuity checkpoints |
| `25724` | Memory planes and triage |
| `4732` | Governance, approvals and audit |
| `30546`, `31028`, `45211` | Service Registry and detail variants |
| `29754` | Observability and health |
| `5262`, `42509`, `45695`, `51194`, `registry-retry` | Administration and Application Registry variants |
| `43375` | Usage and metering |
| `31662`, `42088`, `46170` | Operator deployment and release variants |
| `43916`, `44295`, `44704` | Operator secrets, incidents and data operations |

### Authorized module acceptance

| Module | Minimum authorized proof |
| --- | --- |
| Platform Console | Resolve the real organization and workspace; check overview and readiness |
| AI Agentic Home | Twin proposal with scoped context, provenance and no unapproved write |
| Integration Manager, Marketplace and Activation Hub | One eligible provider, configuration and consent with independent activation readback |
| MCP Manager | Discover tools from an authorized external host; deny a different tenant |
| Capability Manager | Resolve, execute and verify a permitted capability |
| Spine Fabric | Follow one authorized source to a record and its provenance |
| Memory & Continuity | Resume authorized work and reject stale or out-of-scope checkpoints |
| Memory Queue | Triage then verify approved promotion |
| Governance | Approval, rejection, expiry, audited decision and independent readback |
| Service Manager | Distinguish inventory, observed health and verified execution |
| Automation | Inspect actual run status, a failed run and observed output |
| Observability | Correlate a run to a trace; expose unavailable or degraded evidence |
| Administration | Verify membership and deny operator routes to an organization administrator |

## Marketplace provenance and lifecycle

The public route projects [publisher revision `f280b53`](https://github.com/NirmalPrinceJ/spine-marketplace/tree/f280b53e8f77b9182da70d585d5a7b2fe9825506) using the manifest digests and the published external profile. It exposes **1,082 of 1,083** source entries across **13** domain packs. `tenant-mcp-pool` is development-only. Missing metadata is “Not published.” The publisher reports **zero installable listings** for external, development, and Customer Zero profiles. Public listing metadata is not tenant authority.

| Stage | Source and required evidence |
| --- | --- |
| Discovery | Public publisher profile; local Chromium covers pagination, search, details, comparison, combined filters, empty states and exclusion of the development-only detail |
| Installation and configuration | Existing Marketplace installation owner behind Gateway; no eligible listing is recorded at this pin |
| Authorization and activation | Existing isolated test identity and organization, provider-specific consent, Gateway scopes, activation readback; none used in recovery |
| Capability discovery, execution, verification | Effective access through Workspace and SDK/API/MCP; execute and independently read back a permitted operation before extending |

The Gateway public connector catalogue is linked, not consumed by the public listing view. The existing authenticated Platform Marketplace read and connection registry remain separate authorities. No release, Gateway, provider, or interactive One Auth configuration is changed by recovery.

### Recovery verification

- Marketing TypeScript, production Next.js build, and all 536 unit tests passed. The frontend pairing validator accepted 27 operations and the backend/frontend sync contract test passed.
- Five targeted Chromium tests passed: `alignment-check.spec.ts` (desktop bounds and compact navigation), `developer-public.spec.ts` (navigation and published reference links), and `marketplace.spec.ts` (real pinned public artifacts, HubSpot details and comparison, filtering and empty states). Browser tests do not establish external docs uptime or authorized tenant execution.
- Checked-in Vercel Git integration enables `main` and `dev` only. Production workflows require explicit dispatch or pipeline parameters; the recovery checkpoint changes none of those files. A push to the existing PR branch can run validation and is not release evidence.
