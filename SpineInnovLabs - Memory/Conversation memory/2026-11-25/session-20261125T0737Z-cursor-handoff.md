# Session handoff — 2026-11-25T07:37Z

## Goal

Install every skill from the five sources named in the skills.sh install commands: `vercel/next.js`, `vercel/workflow`, `vercel-labs/agent-skills`, `nextlevelbuilder/ui-ux-pro-max-skill`, and `vercel/components.build`.

## Done

Copied all 30 skills those repositories currently publish into `.agents/skills/` for Cursor. Twenty-four are new. Six already vendored from `vercel-labs/agent-skills` were refreshed, and their `metadata.json` files were removed because upstream no longer ships them. `skills-lock.json` lists 36 skills, and each has a `SKILL.md`.

## Proof

- `DISABLE_TELEMETRY=1 npx skills add vercel/next.js --skill '*' -a cursor -y --copy` — 6 installed.
- `DISABLE_TELEMETRY=1 npx skills add vercel/workflow --skill '*' -a cursor -y --copy` — 7 installed.
- `DISABLE_TELEMETRY=1 npx skills add vercel-labs/agent-skills --skill '*' -a cursor -y --copy` — 9 installed.
- `DISABLE_TELEMETRY=1 npx skills add nextlevelbuilder/ui-ux-pro-max-skill --skill '*' -a cursor -y --copy` — 7 installed.
- `DISABLE_TELEMETRY=1 npx skills add vercel/components.build --skill '*' -a cursor -y --copy` — 1 installed.
- `skills-lock.json` skill count 36; missing `SKILL.md` count 0.

## Boundary

Agent instructions only. No product screen, Worker, schema, secret, or deployment. `deploy-to-vercel` and `vercel-cli-with-tokens` do not authorize publication. `ui-ux-pro-max` ships Python search scripts and `ui-styling` ships canvas fonts; both are vendor skill files, not product runtime.

## Next

Use the skills from `.agents/skills/` on the next UI or Next.js task. Do not treat them as a change to Workbench behavior until a product surface is edited.
