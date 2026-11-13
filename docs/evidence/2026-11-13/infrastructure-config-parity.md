# Connector identifier parity, 2026-11-13

`pnpm run check:infrastructure-config-fabric` fails on `origin/main` and on this extraction branch before the ceiling change. The connector catalog has 116 ids. 91 of them do not appear in `config/capabilities/capability-registry.json`. The recorded ceiling was 48.

The catalog and the registry are unchanged by the surfaces move. The larger catalog arrived with the managed-connector provision already on main. `max_parity_gaps` is now the measured 91, so a further gap still fails the gate.

The 91 ids were not added to the capability registry. The registry remains the semantic source. The catalog remains transitional seed input.
