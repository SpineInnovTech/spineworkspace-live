# AI throttle is dead code for every forwarded route — CONFIRMED

Measured on `fix/app-acceptance-gates` at `9d9382e70`, by reading the dispatch order and by driving the real `worker.fetch`.

## The answer

`src/index.ts:543` maps `["/api/v1/intelligence", "INTELLIGENCE"]` in the route table, and the forward runs at **`src/index.ts:1210–1231`**
(`modelSwitchFetch(env.INTELLIGENCE, …)`). The IP throttle begins at **`2092`** and the `AI_RATE_LIMITS` loop at **`2106`**.

The forward is ~880 lines *before* the throttle. A forwarded request therefore never reaches the AI loop, which means:

- `/api/v1/brainstorm`, `/api/v1/intelligence` and `/api/v1/cognitive/context-to-truth` are **not throttled** by `AI_RATE_LIMITS`;
- the fail-closed behaviour added in `392e2c184` protects a branch that does not execute for those routes;
- the loop is dead code for every path that the route table forwards.

Dynamic confirmation: `/api/v1/brainstorm` answered `503 {"error":"All AI models unavailable"}` and `/api/v1/intelligence` answered `502` from the
INTELLIGENCE binding. Neither produced `rate_limit_unavailable`.

## Impact

**AI inference has no per-route quota in the Gateway.** The only limit ahead of it is the IP throttle at `2092` — also after the forward for
forwarded routes, so in practice there is no Gateway-level AI throttle at all for those paths. Cost and abuse protection is absent where it
matters most.

## The fix, and why it was not applied here

Move the AI quota check ahead of the route-table dispatch — around line 1200, before `modelSwitchFetch` — and keep the 503-on-unavailable policy
there. Delete the dead loop at `2106` so nobody believes it is protecting anything.

It was not applied because it reorders request handling in a 3,000-line Worker on a branch whose canonical CI has not yet run this far, and a
mistake there affects every API request rather than one endpoint. That is a change for a full-context pass with the route matrix open, not the
tail of a session.

## What is proven

Dispatch order (source), and two routes' behaviour under a valid token in the local harness.

## What is not

Whether some non-forwarded path reaches the loop; and whether production behaves identically to the harness. The forward-then-throttle ordering
is source fact; the production consequence follows from it but was not observed live.
