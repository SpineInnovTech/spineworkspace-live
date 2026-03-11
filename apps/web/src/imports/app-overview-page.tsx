Plan: In-App Landing Page (Details and Proofs)

Goal

A landing-style page inside the app (authenticated, under /app/*) that contains more details and proofs than the public marketing site. Audiences: new users after onboarding, and existing users who want a deeper reference (architecture, evidence, security, differentiators) without leaving the app.



Current state





App flow: Login → (optional) Signup → Onboarding → LoaderPhase1 → Workspace (WorkspaceShellNew). All post-auth traffic goes to the workspace; there is no separate in-app "overview" or "product" route.



Routing: AppShell.tsx uses stage (login | signup | onboarding | loading | workspace) and, in workspace, passes location.pathname into WorkspaceShellNew as initialPath. There is no branch for /app/overview or similar.



Evidence/proofs in app: Evidence drawer, approval flows, decision logs, and L2/cognitive panels exist inside the workspace; they are not assembled into a single "proofs" page.



1. Route and shell behavior





New path: /app/overview (or /app/product — recommend overview to avoid confusion with "Products" in nav).



Behavior in AppShell: When stage === "workspace" and location.pathname === "/app/overview" (or pathname.startsWith("/app/overview")), render the in-app landing page instead of WorkspaceShellNew. When the user navigates to /app or /app/work/... or /app/personal/..., render the workspace as today.



Auth: Same as today. Only authenticated users who have reached the workspace stage can see /app/overview. Unauthenticated users hitting /app/overview will go through login first; after login/session restore they land in workspace, so they can then navigate to /app/overview if we add a link.



Implementation: In AppShell.tsx, inside the case "workspace": block, add a condition: if location.pathname === "/app/overview", return <InAppLandingPage onNavigateToWorkspace={...} onLogout={handleLogout} /> (or similar). Otherwise keep the existing WorkspaceShellNew render. InAppLandingPage will use the same dark app styling and a simple header (logo + "Go to workspace" + logout) so it feels in-app.



2. In-app landing page component





New file: apps/web/src/pages/app/AppOverviewPage.tsx (or components/app/AppOverviewPage.tsx). Export a single component that takes props such as onNavigateToWorkspace, onLogout, and optionally userName.



Layout: Full-width scrollable page. Minimal header: IntegrateWise logo (link to /app or workspace home), primary CTA "Go to workspace" (navigate to /app/work/dashboard or /app), and logout. No sidebar. Content below in sections.



3. Content sections (details and proofs)

Sections to include, in order. Copy and structure should align with PRODUCT_ARCHITECTURE_80_PERCENT.md and the category messaging (Connect / Propose / Learn; Tools & data / Documents & knowledge / Conversations & memory).







Section



Purpose



Content ideas





Hero



Welcome and one-liner



"Welcome to IntegrateWise." Subline: "One system that connects your tools, your documents, and your decisions. AI proposes; you decide." CTA: "Go to workspace".





How it works (detailed)



Deeper than public How it works



Connect, Propose, Learn with short paragraphs each. Optional: "Your tools & data, documents & knowledge, and conversations & memory feed one decision context." Link to public /how-it-works for even more.





Architecture



Detail for curious users



Three data flows in plain language: Tools & data (connected tools → one source of truth), Documents & knowledge (files → searchable context), Conversations & memory (AI sessions → what the system remembers). Optional: simple Data → AI → You decide → Learning → Data diagram.





Human in the loop



Trust and category



"Nothing executes without your approval." Short explanation: recommendations appear in your workspace; you approve or reject; the system learns from your decisions. Optional: screenshot or mock of approval queue / decision log (or link to "Pending review" in workspace).





Proofs and evidence



Evidence that builds trust



(1) Security and compliance: Encryption (AES-256), RBAC, audit trails, regional residency. (2) Testimonials: 1–2 short quotes (e.g. VP RevOps) from public site or existing testimonial section. (3) Outcomes: 1–2 stats if available (e.g. "40% lower cost than legacy ERP integrations", "2,400+ businesses connected"). (4) In-app proof: "Every recommendation in your workspace is traceable—see the evidence and decision log in your Work views." Link to workspace Pending review / Decision log if routes are stable.





How we differ



Category positioning



Compact comparison: "Others move data. IntegrateWise creates understanding." Rows: Automation tools → Move data; CRMs → Store records; AI agents → Complete tasks; IntegrateWise → Creates understanding + human-in-the-loop. Optional: one row "AI that acts on its own" vs "AI that waits for your approval."





From chaos to clarity



Journey and timeline



Reuse or adapt the "From Chaos to Clarity" timeline from Platform (Connect → Clean → Configure → Learn → Intelligence) so in-app users see the same narrative.





Footer CTA



Next step



"Go to workspace" (primary), "Book a demo" (external Calendly), optional "Documentation" / "Support" if links exist.

No backend or API required for v1. All content can be static or from existing constants; testimonials and stats can be hardcoded or later moved to config.



4. Entry points (how users reach the page)





From workspace: Add a link in the app chrome that goes to /app/overview. Options: (a) User menu (avatar dropdown): add "Product overview" or "How it works" that navigates to /app/overview. (b) Sidebar: add a single item "Overview" or "Product" that navigates to /app/overview. (c) Footer or help section inside workspace: "Learn more" → /app/overview. Recommend (a) or (b) so it’s easy to find.



Post-onboarding (optional): After LoaderPhase1, optionally show a one-time choice: "Go to workspace" vs "See how it works" (navigate to /app/overview). Not required for MVP; can be a follow-up.



5. Styling and UX





Theme: Reuse the app’s dark theme (e.g. #0C1222 background, emerald/slate accents) so the page clearly feels part of the app.



Components: Reuse existing UI primitives (Button, card-style borders, typography) from the app or from @/components/ui where possible. Reuse or adapt content from landing sections (e.g. DifferentiationSection, TraditionalVsSection) so copy stays consistent.



Responsive: Single column, readable on desktop and tablet; header stays compact.



6. Files to add





apps/web/src/pages/app/AppOverviewPage.tsx — main in-app landing component (sections above).



7. Files to modify





apps/web/src/AppShell.tsx — In the case "workspace": block, if location.pathname === "/app/overview", render AppOverviewPage instead of WorkspaceShellNew. Pass onNavigateToWorkspace (e.g. navigate("/app/work/dashboard")) and onLogout.



Workspace nav: Either apps/web/src/components/workspace/workspace-shell-new.tsx (e.g. user menu or a small nav link) or the component that renders the user/avatar menu — add "Product overview" / "How it works" linking to /app/overview. Exact file depends on where the user menu is (e.g. workspace-shell-new or a shared header component).



8. Optional later enhancements





Post-onboarding redirect: After first-time LoaderPhase1, redirect to /app/overview once with a prominent "Go to workspace" so new users see the overview before the main app; then redirect to workspace on subsequent logins.



Dynamic proofs: Pull testimonial or usage stats from an API or feature-flag later.



Deep link from marketing: Public site "See how it works" could link to /app/overview for logged-in users (with fallback to /how-it-works for anonymous).



Summary







Item



Action





Route



/app/overview (auth required, rendered when stage is workspace and path is /app/overview)





Component



AppOverviewPage with Hero, How it works, Architecture, HITL, Proofs, How we differ, Chaos→Clarity, CTAs





Entry



Link from workspace (user menu or sidebar) to /app/overview





Proofs



Security/compliance, testimonials, outcome stats, in-app traceability (evidence/decision log)

No new backend or API; content is static or from existing messaging docs. Implementation is additive and does not change login, onboarding, or workspace routing for other paths.