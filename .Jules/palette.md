## 2026-03-20 - Accessible Dialog and Sheet Close Triggers
**Learning:** Modal primitives (Dialog, Sheet) often render close buttons without visual focus rings or hover state transitions. Screen reader users and keyboard navigators require explicit `aria-label` attributes and prominent focus states (`focus:ring-2 focus:ring-ring focus:ring-offset-2 hover:opacity-100`) to easily identify and interact with dialog dismiss actions.
**Action:** Always ensure close triggers in overlay components include explicit `aria-label="Close"`, visual focus indicators, and transition states.

## 2026-03-31 - Shell Component Icon Buttons
**Learning:** High-level app shell trigger components (sidebar toggles, user avatars, drawer submit buttons, banner dismiss triggers) frequently lack explicit `aria-label` attributes even when underlying primitives (e.g. DialogClose) provide screen reader text.
**Action:** Always verify icon-only buttons in wrapper shell components (`app-shell`, `user-menu`, `ai-assistant`, `demo-banner`) have accessible labels.

## 2026-04-10 - Collapsible Navigation Accordion Disclosures
**Learning:** Collapsible sidebar sections (CRM, Marketing, Clients, Knowledge Hub) that expand and collapse submenus often omit WAI-ARIA disclosure attributes (`aria-expanded`, `aria-controls`), leaving screen readers unable to announce whether sub-navigation items are currently expanded or collapsed.
**Action:** Always include `aria-expanded={isOpen}`, `aria-controls={id}`, and explicit `aria-label` descriptions alongside keyboard focus visible rings on collapsible navigation toggles.

## 2026-04-25 - Interactive Selection Cards with Nested Inputs
**Learning:** Selection cards acting as clickable option containers with nested checkboxes or indicators are often rendered as generic `<div>`s without keyboard focus or accessibility attributes. Keyboard and screen reader users cannot focus or toggle them, and nested inputs create duplicate tab stops if not hidden.
**Action:** Always apply `role="button"`, `tabIndex={0}`, `aria-pressed`, `aria-label`, focus rings (`focus-visible:ring-2`), and `Enter`/`Space` key handlers to container cards while suppressing nested checkbox focus (`tabIndex={-1}`, `aria-hidden="true"`).
