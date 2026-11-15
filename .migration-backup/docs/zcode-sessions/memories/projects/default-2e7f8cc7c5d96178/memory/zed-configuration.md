---
name: zed-configuration
description: Complete Zed editor configuration with vim mode, LSP, formatters, 5
  AI providers, and agent block
metadata:
  node_type: memory
  type: project
  originSessionId: sess_2e2e4d48-95da-47e3-9a38-921fd276dbb3
---

Complete Zed settings.json at `/Users/nirmal/.config/zed/settings.json` with:

**Editor config**: vim_mode=true, base_keymap="Vim", JetBrains Mono, LSP/formatters/languages for TS/Python/Rust/Go, space-leader keymaps (sf=format, se=errors, sb=buffers, etc.)

**language_models (5 providers)**:

- `omniroute`: api_url https://omniroute.z.ai/v1, models: qwen3-coder (32k), llama-4-maverick (128k), deepseek-v3 (64k)
- `cloudflare`: api_url https://api.cloudflare.com/client/v4/accounts/a1bbbb12a32cdbb68dd170b09fe8b5f3/ai/v1, models: @cf/openai/gpt-oss-120b (128k, reasoning medium), @cf/moonshotai/kimi-k2.7-code (262k, tools+images+parallel), @cf/zai-org/glm-5.2 (262k, reasoning medium), @cf/deepseek-ai/deepseek-v4-pro-0813 (1M, reasoning medium), @cf/qwen/qwen2.5-coder-32b-instruct (32k), @cf/meta/llama-3.3-70b-instruct-fp8-fast (24k), @cf/deepseek-ai/deepseek-r1-distill-qwen-32b (80k, reasoning medium, no tools)
- `openrouter`: api_url https://openrouter.ai/api/v1, models: google/gemini-2.5-pro, anthropic/claude-3.5-sonnet, openai/gpt-4o, deepseek/deepseek-chat
- `github`: api_url https://models.inference.ai.azure.com, models: gpt-4o, gpt-4o-mini
- `spineworkspace`: api_url https://api.spineworkspace.com/v1, models: twin-orchestrator

**agent block** (doc-verified schema):

- default_model: {provider: "omniroute", model: "qwen3-coder"}
- inline_assistant_model: {provider: "omniroute", model: "qwen3-coder"}
- commit_message_model: {provider: "cloudflare", model: "@cf/qwen/qwen2.5-coder-32b-instruct"}
- thread_summary_model: {provider: "cloudflare", model: "@cf/meta/llama-3.3-70b-instruct-fp8-fast"}
- compaction_model: {provider: "omniroute", model: "llama-4-maverick"}
- auto_compact: {enabled: true, threshold: 0.75}
- model_parameters: [{provider: "omniroute", temperature: 0.2}, {provider: "cloudflare", temperature: 0.2}, {temperature: 0.7}]

**Env var mapping** (provider ID → env var): OMNIROUTE_API_KEY ✓, OPENROUTER_API_KEY ✓ shell-existing; CLOUDFLARE_API_KEY, GITHUB_MODELS_API_KEY, SPINEWORKSPACE_API_KEY need adding.

**Why**: This is the canonical Zed config mirroring the user's Codex/ZCode/OpenCode setup. All model slugs verified against live Cloudflare account catalog (291 text-gen models). Agent block uses correct schema (array model_parameters, proper provider/model objects).

**How to apply**: Reference when Zed settings need updates. Add missing env vars to shell before Zed picks them up.
