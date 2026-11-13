# Surfaces repository

Portfolio, the public marketing site, and the domain workbench definitions are no longer in this repository. The product Workbench remains `apps/web`.

The recoverable snapshot is branch `cursor/surfaces-snapshot-df70` at `13c1a70615a45c5ea3b3c4efc5d59af1e40e1b2f` on `SpineInnovTech/spineworkspace-live`. That branch is a snapshot. It is not a pull request and it is not a production release.

The GitHub App used by this agent cannot create an organization repository (`Resource not accessible by integration`). An owner with repository-create permission creates the private repository and publishes the snapshot:

```bash
gh repo create SpineInnovTech/spineworkspace-surfaces --private --confirm
git fetch origin 13c1a70615a45c5ea3b3c4efc5d59af1e40e1b2f
git push https://github.com/SpineInnovTech/spineworkspace-surfaces.git 13c1a70615a45c5ea3b3c4efc5d59af1e40e1b2f:refs/heads/main
```

DNS and the Cloudflare worker `spineworkspace-marketing` stay where they are until a separate publication retargets them. Do not treat this document as a deploy instruction.
