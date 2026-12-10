# Bitbucket — canonical source and CI/CD

Bitbucket is Spine's canonical source and pipeline authority. GitHub (`SpineInnovTech/spineworkspace-live`) is
the mirror and distribution surface. CircleCI is retired.

This file records how the canonical remote is configured, what credentials are required, and how to verify that
delivery actually happened. **Nothing here stores a credential.**

## Canonical identity

| Item | Value |
| --- | --- |
| Workspace | `iworg` |
| Repository | `spineworkspace-live` |
| Web | `https://bitbucket.org/iworg/spineworkspace-live` |
| SSH | `git@ssh.bitbucket.org:iworg/spineworkspace-live.git` |
| HTTPS | `https://bitbucket.org/iworg/spineworkspace-live.git` |
| Pipelines | `bitbucket-pipelines.yml` (`required-gates`: install, repository boundary, architecture, runtime/web authority, signals, governed chain, deployment policy/ownership/bindings) |

The local clone carries two remotes: `origin` (GitHub mirror) and `bitbucket` (canonical, SSH).

## Credentials

Bitbucket app passwords are not used. Two supported mechanisms:

1. **OAuth access token** (recommended for a person or a machine identity): Atlassian account → Security →
   API tokens with scopes. Minimum scopes for this repository's work:
   `repository:write`, `pullrequest:write`, `pipeline:read`, `pipeline:write`.
2. **Repository or workspace access token** (scoped to `iworg/spineworkspace-live`): Repository settings →
   Access tokens. Same scopes. Read-only variants may omit `:write` for inspection-only identities.

Store them in Infisical, project `6b21acb7-79c9-48bf-82e7-bf1a4dc9c031`, path `/bitbucket`, as:

| Key | Purpose |
| --- | --- |
| `BITBUCKET_ACCESS_TOKEN` | the token itself (write scope) for the release identity |
| `BITBUCKET_READ_TOKEN` | optional read-only token for verification and console reads |

Never place either in git config, `.env` committed to the repo, logs or evidence. The runtime binding is
documented under "Using the token".

## Using the token

The helper `scripts/release/bitbucket-credential-helper.sh` implements the git credential protocol and reads
`BITBUCKET_ACCESS_TOKEN` at the moment git asks. With no token it prints nothing, so git fails closed instead of
prompting:

```bash
infisical run --projectId 6b21acb7-79c9-48bf-82e7-bf1a4dc9c031 --env prod --path /bitbucket --silent \
  -- git -c credential.helper='!scripts/release/bitbucket-credential-helper.sh' \
        fetch bitbucket --prune
```

For SSH instead, an SSH key registered on the Atlassian account is used and no helper is needed.

## Verifying canonical delivery

A GitHub push is not canonical delivery. Verify against Bitbucket:

```bash
GIT_TERMINAL_PROMPT=0 git ls-remote bitbucket refs/heads/main
```

- With no credential the command fails (`could not read Username`) — that is the current state and it is not
  evidence that the repository is missing.
- With a credential it prints the commit at Bitbucket's `main`. Compare it to `git rev-parse origin/main`
  (GitHub mirror) before claiming parity.

## Pipeline variables

Bitbucket repository variables hold deployment identities, not application secrets:

| Variable | Scope | Purpose |
| --- | --- | --- |
| `CLOUDFLARE_API_TOKEN` | secured | Worker publication for the approved environment |
| `CLOUDFLARE_ACCOUNT_ID` | deployment | account selector |
| `SPINE_RELEASE_IDENTITY` | deployment | who the pipeline acts as |
| `MIRROR_GH_TOKEN` | secured | GitHub token (`contents: write`) for fast-forward mirroring to `SpineInnovTech/spineworkspace-live` |

Application secrets stay in Infisical and are injected at release time; they are not Bitbucket variables.

## Automated sync to GitHub

`bitbucket-pipelines.yml` automatically fast-forward syncs every pushed branch (`pipelines.default`) and tag
(`pipelines.tags`) from `iworg/spineworkspace-live` to `SpineInnovTech/spineworkspace-live` via
`scripts/mirror/github-spineworkspace-live.sh`.

- Pushes are fast-forward only and never prune GitHub-only branches (such as `continuity/sessions` or open PR branches).
- Full clone depth (`clone.depth: full`) is configured on the sync step so pushes do not fail with shallow-update errors.
- For initial catch-up or recovery across all branches and tags, run **Pipelines → Run pipeline → Custom → `sync-github-all`**.
- If `MIRROR_GH_TOKEN` is unset in Bitbucket repository variables, the sync step logs a notice and exits 0 without failing branch builds.

## Remaining human action

1. Create the OAuth access token or repository access token with the scopes above.
2. Write it to Infisical at `/bitbucket` as `BITBUCKET_ACCESS_TOKEN`.
3. Confirm `GIT_TERMINAL_PROMPT=0 git ls-remote bitbucket refs/heads/main` returns a commit.

Until step 3 passes, every commit in this repository is GitHub-mirror-only and no statement may call it canonical
delivery.
