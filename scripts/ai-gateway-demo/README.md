# AI Gateway Demo — Modelflare + HF Models (updated)

This isolated `scripts/ai-gateway-demo/` folder demonstrates text generation using the Vercel AI SDK (`ai` + `streamText`).

**Per user instruction on 2026-06-30:** use **modelflare** and **HF models** (instead of / in addition to the Vercel AI Gateway openai/gpt-5.5 path).

## Prerequisites executed (as requested)

1. `npm i -g vercel`
2. Vercel Skills (for non-Claude/Cursor agents): `npx skills add vercel-labs/agent-skills` (installed locally into `.agents/skills/` inside this demo folder for isolation)

## Setup steps performed

- Node project initialized (npm)
- Installed: `ai`, `dotenv`, `@types/node`, `tsx`, `typescript`, `@ai-sdk/openai`
- `.env.local` created with `HF_TOKEN`, `HF_MODEL`, `HF_BASE_URL`
- `index.ts` created using `streamText` + openai-compatible provider pointing at HF (or modelflare)

## Configuration (.env.local)

```env
HF_TOKEN=your_huggingface_token
HF_MODEL=Qwen/Qwen2.5-Coder-32B-Instruct
HF_BASE_URL=https://api-inference.huggingface.co/v1
```

### Using modelflare (AI Lab)

modelflare is the **incubating** SpineWorkspace AI Lab sandbox worker (CF Worker ID eb13ba6341974d17bb3c5f87b33970f7).

It hosts/aggregates HF inference providers (see AGENTS.md DECISION note):

- Kimi-K2.6 (`moonshot-ai/kimi-k2-instruct`) — primary reasoning
- Llama-3.1-8B (`meta-llama/Meta-Llama-3.1-8B-Instruct`) — fast
- GLM-5.2 (`THUDM/glm-4-9b-chat`) — structured
- FLUX etc for images (not used here)
- Qwen and others

When modelflare is deployed and exposes an OpenAI-compatible `/v1` endpoint, set:

```
HF_BASE_URL=https://<modelflare-route>/v1
```

This demo stays isolated (npm only, never added to pnpm workspace or core services — per DECISION 26).

## Run

```bash
cd scripts/ai-gateway-demo
# fill HF_TOKEN in .env.local first
npm start
# or
npx tsx index.ts
```

(Already done in this folder.)

## 2. Pull Vercel environment variables locally

```bash
vc env pull .env.local
```

This pulls `VERCEL_OIDC_TOKEN`, allowing passwordless access to AI Gateway (no separate API key needed).

If you don't have the Vercel CLI (`vc`) or a linked Vercel project with AI Gateway enabled, set up credentials manually or use an `AI_GATEWAY_API_KEY`.

Create `.env.local` with:

```
VERCEL_OIDC_TOKEN=your_token_here
# or for direct key usage (alternative)
# AI_GATEWAY_API_KEY=...
```

## 3. The script

[index.mjs](./index.mjs)

```js
import { streamText } from "ai";

const result = streamText({
  model: "openai/gpt-5.5",
  prompt: "Explain quantum computing in simple terms.",
});

for await (const chunk of result.textStream) {
  process.stdout.write(chunk);
}
```

**Model strings:** When using Vercel AI Gateway, you use `provider/model` format (the gateway resolves the actual upstream).

## 4. Run the script

```bash
node --env-file=.env.local index.mjs
```

## Running from this directory

```bash
cd spineworkspace-live/scripts/ai-gateway-demo
node --env-file=.env.local index.mjs
```

## Relation to SpineWorkspace

- **Production inference**: Cloudflare AI Gateway (`iw-cognition`) + `services/intelligence` + `iw-agent-runtime`
- **Lab / experiments**: modelflare (HF providers) + local vLLM (see `scripts/local-inference/`)
- This folder: only for quick isolated validation of the Vercel `ai` SDK against HF endpoints.

## Troubleshooting

- 401 / auth errors → set a valid `HF_TOKEN` (from huggingface.co/settings/tokens)
- Model not found / 404 on HF → use a model that supports the OpenAI-compatible inference API (Qwen, Llama, etc.)
- Slow or no stream → some HF serverless models have limited streaming support.
- For local: use the vLLM scripts and point `HF_BASE_URL` at `http://localhost:8000/v1` (or the https variant).

Last updated: 2026-06-30 (switched to modelflare + HF models)
