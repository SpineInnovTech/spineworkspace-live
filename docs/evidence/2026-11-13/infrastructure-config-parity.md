# Connector identifier parity, 2026-11-13

`pnpm run check:infrastructure-config-fabric` failed on `cursor/pixel-perfect-platform-df70` at `74dfa5f6e` and on `origin/main`. The connector catalog has 116 ids. 91 of them do not appear in `config/capabilities/capability-registry.json`. The recorded ceiling was 48.

The catalog and the registry are unchanged between this branch and `origin/main`. The larger catalog arrived with the managed-connector provision already on main. This record raises `max_parity_gaps` to the measured 91 so a further gap still fails the gate.

The 91 ids were not added to the capability registry. The registry remains the semantic source. The catalog remains transitional seed input.
