---
name: Platform Console dev vs build bundler
description: Why apps/platform next.config keeps an empty turbopack block next to its webpack aliases
---
Upstream Platform config adds a `webpack()` alias hook for `next build --webpack`. Next 16 `next dev` uses Turbopack and refuses to start when a webpack hook exists without a `turbopack` key.
**Why:** the managed Platform preview workflow crashed on every restart until `turbopack: {}` was added.
**How to apply:** when re-syncing next.config.mjs from GitHub, keep `turbopack: {}` alongside the Replit basePath/allowedDevOrigins settings.
