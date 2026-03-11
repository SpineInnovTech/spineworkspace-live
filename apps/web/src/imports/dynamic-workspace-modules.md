Here’s a focused prompt you can use that clearly says: keep existing domains as‑is, apply the hanging‑garden system only to new/dynamic domains.

Prompt: Add Hanging-Garden Modules for New/Dynamic Domains Only (Do NOT break existing domains)

We have an existing IntegrateWise app with:

- Spine V2 backend (adaptive data layer).

- A Workspace shell with three views: Personal, Team, Work.

- Existing “deep dive” domains (e.g. Account Success, RevOps, SalesOps, Personal) that already have their own shells and views.

- A Blue–Teal design system wired via ‎⁠styles/globals.css⁠ and ‎⁠utils/colors.ts⁠.

Important constraint:
Do not disturb or rewrite the existing domain shells and views. They must continue to work exactly as they do now.

Instead, I want to introduce a new “hanging garden” modules system that is used only for:

- New domains / dynamic domains.

- Future “packs” that we attach on top of the existing Workspace shell.

Requirements:

1. Preserve existing behavior for current domains

 ▫ All current domain shells (Account Success, RevOps, SalesOps, Personal, etc.) should keep:

 ⁃ Their routing.

 ⁃ Their internal navigation.

 ⁃ Their existing layouts.

 ▫ No breaking changes, no large refactors to these files. They can later be optionally migrated, but not in this step.

2. Introduce a modules system for new/dynamic domains

 ▫ Define a ‎⁠WorkspaceModule⁠ model for pluggable sections:

 ⁃ ‎⁠id⁠, ‎⁠label⁠, ‎⁠icon⁠, ‎⁠description⁠.

 ⁃ ‎⁠sizeHint⁠ (card / panel / full‑width).

 ⁃ ‎⁠dataKey⁠ / bindings for Spine.

 ⁃ Optional ‎⁠roleConstraints⁠ and ‎⁠domainTags⁠ (e.g. ‎⁠['cs', 'sales']⁠).

 ▫ Define a ‎⁠ModulePack⁠ model for grouping modules into department or use‑case packs:

 ⁃ e.g. ‎⁠csPack⁠, ‎⁠salesPack⁠, ‎⁠revopsPack⁠, ‎⁠founderPack⁠.

 ▫ Define a ‎⁠UserWorkspaceLayout⁠ model describing:

 ⁃ Base sections (always present).

 ⁃ Attached module IDs.

 ⁃ Layout positions (slots/rows/columns).

3. Scope: new/dynamic domains only

 ▫ Introduce a way to mark a domain/context as:

 ⁃ ‎⁠legacyShell⁠ (uses existing hard‑coded shell/views), or

 ⁃ ‎⁠dynamicWorkspace⁠ (uses the new module layout engine).

 ▫ For ‎⁠dynamicWorkspace⁠ domains:

 ⁃ The Work view should be composed from:

 ▪ Base Work sections (fixed).

 ▪ Modules from one or more packs (the “hanging garden”).

 ▫ For ‎⁠legacyShell⁠ domains:

 ⁃ Keep using the existing shell and ignore the new layout engine.

4. Integration into WorkspaceShell

 ▫ Extend ‎⁠WorkspaceShell⁠ (or a child component) so that:

 ⁃ It can detect the current domain/context and check ‎⁠legacyShell⁠ vs ‎⁠dynamicWorkspace⁠.

 ⁃ If ‎⁠legacyShell⁠ → render as today (no change).

 ⁃ If ‎⁠dynamicWorkspace⁠ → render via a new ‎⁠DynamicWorkView⁠ component that:

 ▪ Pulls the user’s ‎⁠UserWorkspaceLayout⁠ from Spine or local state.

 ▪ Renders base sections + modules in the correct layout.

 ▫ Make sure this is feature‑flag friendly or config‑driven, so we can roll out dynamic domains gradually.

5. Onboarding and packs (for dynamic domains)

 ▫ Onboarding already collects role/department/org type.

 ▫ For ‎⁠dynamicWorkspace⁠ domains:

 ⁃ Map role + department → default ‎⁠ModulePack⁠ for the Work view.

 ⁃ Initialize a default ‎⁠UserWorkspaceLayout⁠ using that pack.

 ▫ For legacy domains, keep the current behavior.

6. Module catalog for dynamic domains

 ▫ Only for ‎⁠dynamicWorkspace⁠ domains, add:

 ⁃ An “Add section” / “Customize workspace” control in the Work view.

 ⁃ A module catalog UI that lists:

 ▪ Modules from the user’s primary pack.

 ▪ Other allowed modules (cross‑department), filtered by role.

 ▫ When a user adds/removes/reorders modules:

 ⁃ Update ‎⁠UserWorkspaceLayout⁠ for that dynamic domain only.

 ▫ Legacy domains do not get this UI yet.

7. Design & tokens

 ▫ All new components must use existing design tokens:

 ⁃ CSS vars from ‎⁠globals.css⁠.

 ⁃ Color helpers from ‎⁠utils/colors.ts⁠ (‎⁠COLORS⁠, ‎⁠UI_COLORS⁠, ‎⁠TW_COLORS⁠).

 ▫ Do not introduce new hard‑coded colors.

What I want from you:

- TypeScript interfaces for:

 ▫ ‎⁠WorkspaceModule⁠, ‎⁠ModulePack⁠, ‎⁠UserWorkspaceLayout⁠.

 ▫ A domain/context config type that distinguishes ‎⁠legacyShell⁠ vs ‎⁠dynamicWorkspace⁠.

- A proposed integration plan for ‎⁠WorkspaceShell⁠:

 ▫ How to detect which rendering path to use.

 ▫ How to keep code paths for legacy vs dynamic clearly separated.

- React component skeletons for:

 ▫ ‎⁠DynamicWorkView⁠ (base sections + modules).

 ▫ ‎⁠ModuleCatalog⁠ / “Add section” flow.

- Example code showing:

 ▫ How to register a new dynamic domain and its packs.

 ▫ How a dynamic domain’s Work view is rendered without affecting legacy domains.

Keep changes incremental and backward‑compatible: all existing domains must continue to behave exactly as they do today, while new/dynamic domains use the hanging‑garden system.