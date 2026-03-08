# Cloudflare KV Usage

Reference for using Cloudflare Workers KV in IntegrateWise services.

## Basic API

```ts
export default {
  async fetch(request: Request, env: Env, ctx: ExecutionContext) {
    // Write a key-value pair
    await env.KV.put("KEY", "VALUE");

    // Read a key-value pair
    const value = await env.KV.get("KEY");

    // List all key-value pairs (optionally with prefix)
    const allKeys = await env.KV.list();
    const prefixed = await env.KV.list({ prefix: "recs:" });

    // Delete a key-value pair
    await env.KV.delete("KEY");

    return new Response(
      JSON.stringify({ value, allKeys }),
      { headers: { "Content-Type": "application/json" } }
    );
  },
};
```

## wrangler.toml Binding

```toml
[[kv_namespaces]]
binding = "KV"
id = "<namespace-id>"
```

## Create a KV Namespace

```bash
# Create namespace (returns id)
wrangler kv namespace create "L2_INSIGHTS"

# Add the returned id to wrangler.toml
```

## L2 Service

The L2 worker uses `L2_INSIGHTS` KV when bound:

- `insights:{userId}:{viewId}` — stored insights (array of `{id, title, body?, ...}`)
- `recs:{userId}:{viewId}` — recommendations (array of full recs) **or** decision map `{recId: {decision, actor, ts, reason?}}`. POST decision with `viewId` creates/updates this key.
- `dismissed:{userId}` — dismissed insight IDs (30-day TTL)

Without the binding, L2 falls back to in-memory demo data.
