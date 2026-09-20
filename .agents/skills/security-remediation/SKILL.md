---
name: security-remediation
description: "Remediate exposed secrets and security findings — Infisical rotation, history purge, guard violations"
---


# Security Remediation

## Exposed secrets

1. Rotate FIRST, purge second — a rotated key in git history is harmless;
  an unrotated key scrubbed from HEAD is still compromised.
2. New values go to Infisical `iw-providers`; configs carry `${VAR}` refs.
3. Known exposures pending rotation: OmniRoute key (was literal in
   `.mcp.json`), Neon API key + Postgres URL (pasted in transcripts),
   kirocrew config literals in dev-spine-vault, zai-mcp-server hex secret.
4. History purge requires coordinated rewrite + force-push — never do it
   unilaterally.

## Findings

- spine-guard violations in dev-spine-vault: fix the host config, or
  `--baseline-write` only for deliberate acceptance — never baseline new
  literal secrets.
- Dependabot: 727 flags on default branch (66 critical, 235 high) —
  triage criticals first, prefer version bumps ≥7 days old.
- `pnpm validate:mcp` literal-secret scan must stay green.

## Rules

- Never print, commit, or echo secret values — including in this skill's
  own outputs.
- Public MCP tools return metadata/status only; values resolve server-side.
- Rotation evidence: record what rotated, when, and the closure check —
  not the value.

Capabilities: `secrets.metadata.read`, `evidence.get`, `action.prepare`.
