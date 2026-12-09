---
name: Authentication provider direction
description: User chose to migrate from Replit Auth to Replit-managed Clerk authentication.
---

The user explicitly requested switching from Replit Auth to Clerk authentication (proposed as an isolated Clerk migration task).

**Why:** The user selected "Switch to Clerk authentication instead" after previously using Replit Auth.

**How to apply:** Use Replit-managed Clerk authentication once the migration task is approved and merged, without treating authenticated identity as automatic administrator or tenant authorization. Preserve business data and access-control boundaries.
