# URL-P2-C — GitHub / Vercel / Netlify admin checklist

**Status:** External (org admin). Does not block URL-P2-A engineering.

## Branch protection (target: `dev` PRs)

- [ ] Remove required **Vercel** deployment status checks (all `integratewise-*`, `spineworkspace`, `marketing`, `platform` projects showing blocked account).
- [ ] Remove required **Netlify** checks (`integratewiseai` header/redirect/pages rules).
- [ ] Keep **CircleCI** `gate` (and agreed release workflows) as required.
- [ ] Revoke or uninstall **Vercel** GitHub App for `SpineInnovLabs/spineworkspace-live` if no longer used.
- [ ] Revoke or uninstall **Netlify** GitHub App for this repo if decommission complete.

## Verification

- [ ] Open a test PR to `dev`; confirm only CircleCI (and intentional checks) block merge.
- [ ] Record completion date in this file (no secrets).
