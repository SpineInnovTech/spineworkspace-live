# AI throttle reachability — a branch that may never run

Measured on `fix/app-acceptance-gates` (after `392e2c184`), by driving the real `worker.fetch` with a verified tenant-bound token.

## What was observed

| Route | With `RATE_LIMITS` removed | What answered |
| --- | --- | --- |
| `/api/v1/brainstorm` | `503` | `{"error":"All AI models unavailable"}` — a model-availability gate |
| `/api/v1/intelligence` | `502` | the INTELLIGENCE service binding, not the limiter |

Neither request produced `rate_limit_unavailable`, which is the response `392e2c184` added. In both cases something earlier in the
pipeline answered first.

## Why this matters more than the patch

If no public path reaches the `AI_RATE_LIMITS` loop, then **the AI endpoints are not being throttled at all** — and the fail-closed
change in `392e2c184` is a protection on a branch that never executes. That is a security finding, not a test problem.

Two possibilities, and they need different fixes:

1. **The loop is dead code** — the forward table or an earlier gate returns before it. Fix: move the throttle ahead of the forward, or
   delete the loop and implement throttling where AI requests are actually dispatched.
2. **It is reachable under conditions the harness does not reproduce** — a different method, a query string, a non-forwarded path.
   Fix: identify those conditions from the route matrix and test one.

## What is honestly known

- The branch exists, compiles, and returns 503 when `RATE_LIMITS` is missing **if it is reached**.
- It was not reached for the two routes tried, under a valid token, in the local harness.
- Three tests were written and **removed rather than weakened**: a test asserting an unreachable branch reads as coverage and is worse
  than no test.

## Next step, precisely

Trace `AI_RATE_LIMITS` against the forward table in `index.ts`: find whether any request path can reach that loop after the IP throttle and
before forwarding. If none can, this is a live gap in AI cost protection and belongs in the release blockers, not in a code comment.
