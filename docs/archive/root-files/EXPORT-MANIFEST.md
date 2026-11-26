# SpineWorkspace Agent Export — Manifest

**Created:** 2026-09-05
**Size:** 930KB
**Files:** 433
**Credentials:** EXCLUDED

---

## Contents

```
iw-export/
├── settings/           22 files — Project config, AGENTS.md, KNOWLEDGEBASE.md
│   ├── AGENTS.md           Agent operating guide
│   ├── KNOWLEDGEBASE.md    Complete agent knowledgebase (19 sections)
│   ├── LESSONS.md          Lessons learned from session
│   ├── package.json        Project metadata
│   ├── turbo.json          Build config
│   ├── pnpm-workspace.yaml Workspace config
│   ├── tsconfig.*.json     TypeScript config
│   ├── vitest.config.ts    Test config
│   ├── eslint.config.js    Lint config
│   ├── lefthook.yml        Git hooks
│   ├── .rules              Project rules
│   └── .mcp.json           MCP config
│
├── memory/              1 file — Agent memory and context
│   └── .cursorrules        Cursor rules
│
├── skills/            310 files — Agent skills
│   ├── deploy-to-vercel/
│   ├── gstack/
│   ├── vercel-cli-with-tokens/
│   ├── vercel-composition-patterns/
│   ├── vercel-optimize/
│   ├── vercel-react-best-practices/
│   ├── vercel-react-native-skills/
│   ├── vercel-react-view-transitions/
│   ├── web-design-guidelines/
│   ├── writing-guidelines/
│   └── xlsx/
│
├── crons/               3 files — Cron configurations
│   ├── cron.ts             Cron expression parser
│   ├── cron.test.ts        Cron tests
│   └── templates.ts        Task templates
│
├── lessons/             1 file — Lessons learned
│   └── LESSONS.md          What worked, what didn't, key insights
│
├── canonical-docs/     46 files — Canonical documentation
│   ├── 00-SPINEWORKSPACE-SPINEWORKSPACE-CANON.md
│   ├── 01-SPINEWORKSPACE-OPERATING-MODEL.md
│   ├── 02-BUSINESS-CONTEXT-SPINE-6.1.md
│   ├── 03-SPINEWORKSPACE-UPDATED-FULL-FORM.md
│   ├── 04-CANONICAL-END-TO-END-SPECIFICATION.md
│   ├── 05-SPINE-SCHEMA-BUSINESS-CONTEXT-STANDARD.md
│   ├── 06-CONNECTOR-SCHEMA-CAPABILITY-CONTINUITY-6.1.md
│   ├── 17-IMPLEMENTATION-ALIGNMENT-AND-GAP-REGISTER.md
│   ├── 18-CANONICAL-GLOSSARY.md
│   ├── DATA-ALLOCATION-MATRIX-AND-DOMAIN-KPI-BLUEPRINT.md
│   ├── FOUNDER-*.md        Founder canon documents
│   ├── OPS_PLATFORM.md     Platform operations
│   ├── adr/                Architecture Decision Records
│   └── memory-baseline/    Memory baseline
│
├── scripts/              4 files — Build and verification scripts
│   ├── apply-spine-migrations.mjs
│   ├── seed-connector-catalog.ts
│   ├── seed-d1-connector-catalog.ts
│   └── verify-spine-schema.mjs
│
└── configs/              4 files — Wrangler configurations
    ├── wrangler.toml
    ├── wrangler.dev.toml
    ├── wrangler.customer-zero.toml
    └── wrangler.external-users.toml
```

---

## Excluded (by design)

- `.infisical.json` — Secrets management
- `node_modules/` — Dependencies (regenerable)
- `.pnpm-store/` — Package cache
- `dist/` — Build output
- `.turbo/` — Turbo cache
- `pnpm-lock.yaml` — Lock file (regenerable)
- Any API keys, tokens, or credentials

---

## How to use

1. Unzip: `unzip iw-agent-export.zip`
2. Read `settings/AGENTS.md` for agent operating guide
3. Read `settings/KNOWLEDGEBASE.md` for complete context
4. Read `lessons/LESSONS.md` for session learnings
5. Read `canonical-docs/` for architectural doctrine
6. Skills in `skills/` are ready to use

---

## Key files for immediate context

| File                                                      | Purpose                                 |
| --------------------------------------------------------- | --------------------------------------- |
| `settings/AGENTS.md`                                      | Agent operating guide — read this first |
| `settings/KNOWLEDGEBASE.md`                               | Complete knowledgebase — 19 sections    |
| `lessons/LESSONS.md`                                      | What worked, what didn't, priority gaps |
| `canonical-docs/00-SPINEWORKSPACE-SPINEWORKSPACE-CANON.md` | The full canon                          |
| `canonical-docs/18-CANONICAL-GLOSSARY.md`                 | Terminology                             |
