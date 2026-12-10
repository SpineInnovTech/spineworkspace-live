---
name: spine-replit-preview
description: Use when starting or changing the Replit preview of Spine Platform and Spine Marketing, including .replit workflows, ports 3002 and 5001, and the Run button. Do not use for Cloudflare publication, Bitbucket production releases, or feature work inside either app.
---

# Spine Replit preview

Read `replit.md` and `.replit` before changing how the preview starts.

1. Keep the Run button on the Project workflow. It installs, builds `@spineworkspace/sdk` and `@spineworkspace/spine-schema`, then starts both previews.
2. Spine Platform listens on port 3002. Spine Marketing listens on port 5001. Leave those ports as they are.
3. Do not add a `[deployment]` section. A Repl does not publish this product. Releases stay on Bitbucket Pipelines and Cloudflare.
4. Do not write secrets into `.replit`, `replit.md`, or any committed file.
5. Do not mint or paste an external access token into the repository or into chat. A caller outside the browser uses a token stored in the secret manager, sent as `Authorization: Bearer`. Browser previews use a normal Replit sign-in.
6. Do not approve Replit AI Integrations. If Agent shows a confirmation for OpenAI, Anthropic, Google, Grok, or OpenRouter marked "Replit managed", dismiss it. Do not add a provider API key as a fallback. Model choice stays in the Spine AI Model Control Plane.
