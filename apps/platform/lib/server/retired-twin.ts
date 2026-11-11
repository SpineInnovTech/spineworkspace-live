/** Historical process-local runs and unsupported Work routes are not a durable owner. */
export function retiredTwinResponse() {
  return Response.json(
    { error: "legacy_twin_retired", next: "/intelligence/twin" },
    {
      status: 410,
      headers: { "cache-control": "private, no-store", Vary: "Cookie, Authorization" },
    }
  );
}
