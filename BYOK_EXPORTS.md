# BYOK API Tokens Exported from Coding Tools

This document lists all BYOK (Bring Your Own Key) API tokens extracted from your coding tools.

## Extracted Tokens

### 1. OmniRoute API Key

- **Source**: `zed/settings.json`
- **Value**: `REMOVED-SECRET`
- **Base URL**: `http://localhost:20128/v1`
- **Models**: `auto/best-free`, `auto/best-fast`, `auto/best-coding`, etc.

### 2. GLM API Key (Z.ai)

- **Source**: `~/.zshrc`
- **Value**: `REMOVED-SECRET`
- **Models**: `glm-5.3-flash`, `glm-5.3`

### 3. Cloudflare Account ID

- **Source**: `opencode.json`
- **Value**: `a1bbbb12a32cdbb68dd170b09fe8b5f3`
- **API URL**: `https://api.cloudflare.com/client/v4/accounts/[account-id]/ai/v1`
- **Models**: Llama 3.3 70B, Qwen 2.5 Coder 32B, GPT-OSS 120B, etc.
- **Token**: Loaded from macOS Keychain (SpineWorkspace-Cloudflare-\* entries)

### 4. Twin Workbench

- **URL**: `http://localhost:8790/v1`
- **Models**: `twin/orchestrate`, `twin/chat`, `twin/triage`, etc.
- **API Key**: Loaded from environment variables

## Export Scripts

### Run the extraction script:

```bash
source /Users/nirmal/Github/spineworkspace-live/scripts/export-byok-tokens.sh
```

### Or use the main export script:

```bash
source /Users/nirmal/Github/spineworkspace-live/export-tokens.sh
```

## Tokens Not Extracted (Manual Setup Required)

The following tokens need to be added manually:

| Provider       | Configuration Key       | Status              |
| -------------- | ----------------------- | ------------------- |
| Z.ai Coding    | `ZAI_CODING_API_KEY`    | Add to .zshrc.local |
| Dashcope       | `DASHCOPE_API_KEY`      | Add to .zshrc.local |
| OpenRouter     | `OPENROUTER_API_KEY`    | Add to .zshrc.local |
| Hugging Face   | `HF_TOKEN`              | Add to .zshrc.local |
| GitHub Copilot | `GITHUB_MODELS_TOKEN`   | Add to .zshrc.local |
| Supabase       | `SUPABASE_ACCESS_TOKEN` | Add to .zshrc.local |
| Figma          | `FIGMA_ACCESS_TOKEN`    | Add to .zshrc.local |
| Firecrawl      | `FIRECRAWL_API_KEY`     | Add to .zshrc.local |
| Pipedrive      | `PIPEDRIVE_API_TOKEN`   | Add to .zshrc.local |
| Zoho Books     | `ZOHO_BOOKS_MCP_URL`    | Add to .zshrc.local |
| Brave Search   | `BRAVE_API_KEY`         | Add to .zshrc.local |

## To Add Tokens Permanently:

```bash
echo 'export OMNIROUTE_API_KEY="REMOVED-SECRET"' >> ~/.zshrc.local
echo 'export OMNIROUTE_BASE_URL="http://localhost:20128/v1"' >> ~/.zshrc.local
echo 'export GLM_API_KEY="REMOVED-SECRET"' >> ~/.zshrc.local
echo 'export TWIN_WORKBENCH_URL="http://localhost:8790/v1"' >> ~/.zshrc.local

# Restart shell or source new config
source ~/.zshrc
```

## Kiro MCP Configuration

Update `~/.kiro/settings/mcp.json` to include these BYOK providers:

```json
{
  "mcpServers": {
    "omniroute-byok": {
      "command": "npx",
      "args": ["-y", "@modelcontextprotocol/server-openai"],
      "env": {
        "OPENAI_API_KEY": "${OMNIROUTE_API_KEY}",
        "OPENAI_BASE_URL": "http://localhost:20128/v1",
        "OPENAI_MODEL_NAME": "auto/best-free"
      }
    },
    "zai-byok": {
      "command": "npx",
      "args": ["-y", "@modelcontextprotocol/server-openai"],
      "env": {
        "OPENAI_API_KEY": "${GLM_API_KEY}",
        "OPENAI_BASE_URL": "https://api.z.ai/api/v1",
        "OPENAI_MODEL_NAME": "glm-5.3-flash"
      }
    }
  }
}
```

## Verification

Run this to verify all tokens are loaded:

```bash
echo "OMNIROUTE_API_KEY: ${OMNIROUTE_API_KEY:0:20}..."
echo "GLM_API_KEY: ${GLM_API_KEY:0:20}..."
```

## Files Created

- `/Users/nirmal/Github/spineworkspace-live/scripts/export-byok-tokens.sh` - Main extraction script
- `/Users/nirmal/Github/spineworkspace-live/export-tokens.sh` - Environment export script
- `/Users/nirmal/Github/spineworkspace-live/.envrc` - Direnv configuration
- `/Users/nirmal/Github/spineworkspace-live/.env.example` - Template file
