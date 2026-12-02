# @spineworkspace/platform-ui

Platform Console experiences embeddable in other customer applications: integration and connection status, capability availability, activation hand-off to the Console.

Experience package (ADR-2026-12-02-03): proprietary, private, published only to the private `@integratewise` npm
registry once release builds exist. Created as a boundary on 2026-12-02 (founder decision); its components move here
from **apps/platform** (Platform Console) as that application builds them.

## Rules

- Exports SDK-bound slices for use in context: panels, cards, inspectors, lists. Whole applications stay deployed
  once and are reached through the shared shell's application switcher.
- The host application passes the `@spineworkspace/sdk` client and the verified context. Nothing here reads a
  session, holds credentials or calls a URL the SDK does not own.
- Presentation comes from `@spineworkspace/design-system` tokens and primitives (the `workspace` appearance).
- Never imports from `apps/*` or Platform Admin, and never re-implements a Platform capability; activation and
  administration hand off to the Platform Console.
