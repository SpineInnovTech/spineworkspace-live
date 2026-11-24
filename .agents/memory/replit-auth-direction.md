---
name: Replit authentication direction
description: Explicit replacement of the existing sign-in provider in both apps.
---

The user requested: "Use Replit auth and replace the auth", applying to both Spine Platform and Spine Workspace.

**Why:** The user explicitly changed the provider choice after requesting authentication for both apps. This supersedes the earlier requirement to preserve One Auth as the sign-in provider.

**How to apply:** Migrate sign-in to Replit Auth without treating authenticated identity as automatic administrator or tenant authorization. Preserve business data and access-control boundaries.
