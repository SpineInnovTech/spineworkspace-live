# Workbench Canvas connection status

Status: **Proven locally**; production receipt belongs to the subsequent public Workbench release.

The existing routed Canvas receives its nodes from the authorized projection, independently of its live-update connection. Its toolbar previously displayed “Connecting...” for every disconnected or failed stream. The toolbar now reports connecting, connected or unavailable from the actual hook status. Loaded records remain visible. No stream event, backend capability, identity or authorization result is invented.

The public-capture review reproduced the failure: the legacy Canvas stream uses a Clerk-only tenant helper while the application signs in through Descope. The stream endpoint also supplies only initialization and heartbeats. Repairing that backend integration is separate work; this correction does not claim live business updates.

Proof: the web production build passes; the existing authorized Canvas/Work-region suites pass 16 tests. The public release will capture the real unavailable state and verify the rendered toolbar. No signed-in production result is claimed.

Trace: SPINE-UI · SPINE-PROJ.
