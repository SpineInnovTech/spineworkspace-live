# Glossary

[Back to index](README.md)

| Term | Meaning |
| --- | --- |
| **SpineWorkspace** | The product and brand: a shared workspace where humans and AI work from the same governed business context. Written as one word. |
| **Spine InnovTech** | The parent company (Spine InnovTech Private Limited). |
| **Spine / Spine Fabric** | The governed data fabric under the workspace: the single source of truth for business context and connection state. A data spine, never an anatomical one. |
| **Spine Intelligence Platform** | The headless backend: Gateway, One Auth, One Access, Fabric, Projection Engine, Twin, MCP, Integration Manager, Govern/Hermes. |
| **Business Context** | The authoritative model of what exists, what happened, and what matters, anchored on the account. |
| **Account** | The root anchor. Every meaningful event should resolve to an `account_id`. |
| **Gateway** | The single backend entry point for all frontends: auth checks, tenant resolution, routing, policy. |
| **One Auth** | Authentication and identity authority of the platform. |
| **One Access** | Authorization: roles, tenant membership, permissions. Being signed in is not being authorized. |
| **Integration Manager** | Owns connector bindings, connection health, discovery, and activation. |
| **Connection** | A binding to an external tool, with a source, ownership mode, broker, status, and verification level. |
| **MCP / Spine Network MCP** | Model Context Protocol tools and servers used by AI hosts to reach Spine capabilities. |
| **Capability** | An authorized action or tool that makes approved work possible. |
| **Workbench** | The human work surface (`apps/web`). The **Twin Workbench** is the Twin's first-class experience in the same app. |
| **Twin** | The role-aware AI counterpart that shares the user's business context and proposes work. |
| **Domain twin** | A domain-specific Twin agent (the registry lists 18). |
| **Platform Console / Platform Board** | The customer platform app (`apps/platform`) for integrations, capabilities, governance, and admin. |
| **Control Board** | The operator-only part of the Platform app (`/control/*`). |
| **Govern** | The governance runtime: authority, risk, approval, policy. |
| **Hermes** | The execution runtime that carries out approved plans, with retries and outcome collection. |
| **Approval plan** | A frozen, hashed proposal (ID `xpl_...`) that a human approves or rejects before execution. |
| **Projection** | An authorized, role- and domain-specific view of business context that the browser may render. |
| **Projection registry** | The mapping of projections to views in `apps/web/lib/projection-registry`. |
| **Donor view** | An existing UI implementation reused for a canonical projection, with a Keep, Merge, or Adapt decision. |
| **Disposition** | Why a view stays unbound: bind, preserve, platform-link, synthesis, or defer. |
| **L1** | The domain view layer (`apps/web/components/l1`): the dynamic Work area of the sidebar. Planning documents also use L1–L5/L6 for evidence levels of completeness (accessible, interactive, connected, interconnected, verified). |
| **Domain view** | An L1 view for one department, such as account-success, finance, or legal. |
| **Lens** | An older UI layer (`cs`, `bs`, `os`) that renders the same components with different navigation, fields, and labels. |
| **IW** | Short for IntegrateWise, the product's earlier name. It survives in code names (`components/iw`, `--iw-*` tokens, `IW_GATEWAY_URL`) and legacy resource names. Not a live brand. |
| **Customer Zero** | Using SpineWorkspace to run Spine InnovTech's own operations, as the internal proving tenant (`apps/web/lib/customer-zero`). |
| **Beacon** | **Planned** discovery and pairing protocol that connects a deployed frontend to the central platform. |
| **Developer Studio** | **Planned** domain-aware builder for creating and publishing Workbench views. |
| **My Connections** | **Planned** shared component that proves Platform and Workbench read the same connection state. |
| **Artifact** | A Replit app with its own preview path (web, mobile, slides, video, API). |
| **Canvas** | The Replit design board where mockup-sandbox components are embedded. |
| **`.migration-backup`** | The folder holding the imported canonical monorepo that the Spine Next.js previews run from. |
