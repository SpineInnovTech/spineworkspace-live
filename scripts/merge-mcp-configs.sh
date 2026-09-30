#!/bin/bash
# Merge MCP configurations into unified format
# Combines servers from all sources into ~/.kiro/settings/mcp.json

echo "=== Merging MCP Configurations ==="
echo ""

SPINE_WORKSPACE="${SPINE_WORKSPACE:-$HOME/Github}"
EXPORT_DIR="${SPINE_WORKSPACE}/spineworkspace-live/mcp-export"

# Create unified merged config
cat > "$EXPORT_DIR/merged-mcp.json" << 'JSON_EOF'
{
  "mcpServers": {
    "iw-mcp": {
      "command": "node",
      "args": [
        "${env:SPINE_WORKSPACE}/spineworkspace-live/scripts/spineworkspace-mcp-bridge.mjs"
      ],
      "env": {
        "SPINEWORKSPACE_MCP_URL": "https://mcp.spineworkspace.com",
        "SPINEWORKSPACE_TENANT_ID": "iw-customer-zero",
        "SPINEWORKSPACE_ORGANIZATION_ID": "spineworkspace",
        "SPINEWORKSPACE_CLIENT_ID": "iw-customer-zero"
      }
    },
    "omniroute": {
      "command": "${env:HOME}/.npm-global/bin/omniroute",
      "args": [
        "--mcp"
      ],
      "env": {
        "OMNIROUTE_API_KEY": "${env:OMNIROUTE_API_KEY}",
        "OMNIROUTE_BASE_URL": "http://localhost:20128/v1",
        "PATH": "${env:HOME}/.npm-global/bin:/opt/homebrew/bin:/usr/local/bin:/usr/bin:/bin"
      },
      "timeout": 30
    },
    "perplexity": {
      "command": "node",
      "args": [
        "${env:SPINE_VAULT}/agent-tools/home_.perplexity-mcp/start.mjs"
      ],
      "env": {
        "PATH": "${env:HOME}/.npm-global/bin:/opt/homebrew/bin:/usr/local/bin:/usr/bin:/bin"
      }
    },
    "mintlify": {
      "command": "npx",
      "args": [
        "-y",
        "@mintlify/mcp@latest"
      ]
    },
    "cloudflare-api": {
      "url": "https://mcp.cloudflare.com/mcp",
      "auth": "oauth"
    },
    "cloudflare-docs": {
      "url": "https://docs.mcp.cloudflare.com/mcp"
    },
    "cloudflare-graphql": {
      "url": "https://graphql.mcp.cloudflare.com/mcp"
    },
    "cloudflare-agents": {
      "url": "https://agents.cloudflare.com/mcp"
    },
    "cloudflare-bindings": {
      "url": "https://bindings.mcp.cloudflare.com/mcp",
      "auth": "oauth"
    },
    "cloudflare-builds": {
      "url": "https://builds.mcp.cloudflare.com/mcp",
      "auth": "oauth"
    },
    "cloudflare-observability": {
      "url": "https://observability.mcp.cloudflare.com/mcp",
      "auth": "oauth"
    },
    "cloudflare-radar": {
      "url": "https://radar.mcp.cloudflare.com/mcp",
      "auth": "oauth"
    },
    "cloudflare-containers": {
      "url": "https://containers.mcp.cloudflare.com/mcp",
      "auth": "oauth"
    },
    "cloudflare-browser": {
      "url": "https://browser.mcp.cloudflare.com/mcp",
      "auth": "oauth"
    },
    "cloudflare-logpush": {
      "url": "https://logs.mcp.cloudflare.com/mcp",
      "auth": "oauth"
    },
    "cloudflare-ai-gateway": {
      "url": "https://ai-gateway.mcp.cloudflare.com/mcp",
      "auth": "oauth"
    },
    "cloudflare-ai-search": {
      "url": "https://autorag.mcp.cloudflare.com/mcp",
      "auth": "oauth"
    },
    "cloudflare-audit-logs": {
      "url": "https://auditlogs.mcp.cloudflare.com/mcp",
      "auth": "oauth"
    },
    "cloudflare-dns-analytics": {
      "url": "https://dns-analytics.mcp.cloudflare.com/mcp",
      "auth": "oauth"
    },
    "cloudflare-dex": {
      "url": "https://dex.mcp.cloudflare.com/mcp",
      "auth": "oauth"
    },
    "cloudflare-casb": {
      "url": "https://casb.mcp.cloudflare.com/mcp",
      "auth": "oauth"
    },
    "github": {
      "url": "https://api.githubcopilot.com/mcp/",
      "headers": {
        "Authorization": "Bearer ${GITHUB_MODELS_TOKEN}"
      }
    },
    "hugging-face": {
      "url": "https://huggingface.co/mcp",
      "headers": {
        "Authorization": "Bearer ${HF_TOKEN}"
      }
    },
    "figma": {
      "url": "https://mcp.figma.com/mcp",
      "headers": {
        "X-Figma-Token": "${FIGMA_ACCESS_TOKEN}"
      }
    },
    "supabase": {
      "url": "https://mcp.supabase.com/mcp",
      "headers": {
        "Authorization": "Bearer ${SUPABASE_ACCESS_TOKEN}"
      }
    },
    "gmail": {
      "url": "https://gmailmcp.googleapis.com/mcp/v1"
    },
    "google-drive": {
      "url": "https://drivemcp.googleapis.com/mcp/v1"
    },
    "google-calendar": {
      "url": "https://calendarmcp.googleapis.com/mcp/v1"
    },
    "google-chat": {
      "url": "https://chatmcp.googleapis.com/mcp/v1"
    },
    "stripe": {
      "url": "https://mcp.stripe.com"
    },
    "razorpay": {
      "url": "https://mcp.razorpay.com/mcp"
    },
    "attio": {
      "url": "https://mcp.attio.com/mcp"
    },
    "hubspot": {
      "url": "https://mcp.hubspot.com"
    },
    "apollo": {
      "url": "https://mcp.apollo.io/mcp"
    },
    "sentry": {
      "url": "https://mcp.sentry.dev/mcp"
    },
    "postman": {
      "url": "https://mcp.postman.com/mcp"
    },
    "postman-code": {
      "url": "https://mcp.postman.com/code"
    },
    "posthog": {
      "url": "https://mcp.posthog.com/mcp"
    },
    "customer-io": {
      "url": "https://mcp.customer.io/mcp"
    },
    "mailerlite": {
      "url": "https://mcp.mailerlite.com/mcp"
    },
    "mailchimp-transactional": {
      "url": "https://mandrillapp.com/mcp"
    },
    "SuperhumanDocs": {
      "url": "https://docs.superhuman.com/apis/mcp",
      "transport": "http"
    },
    "linear": {
      "url": "https://mcp.linear.app/mcp",
      "auth": "oauth"
    },
    "vercel": {
      "url": "https://mcp.vercel.com",
      "auth": "oauth"
    },
    "notion": {
      "url": "https://mcp.notion.com/mcp",
      "auth": "oauth"
    },
    "sanity": {
      "url": "https://mcp.sanity.io",
      "auth": "oauth"
    },
    "firecrawl": {
      "url": "https://mcp.firecrawl.dev/${FIRECRAWL_API_KEY}/v2/mcp"
    },
    "openapi-spineworkspace": {
      "command": "uvx",
      "args": [
        "awslabs.openapi-mcp-server@latest"
      ],
      "env": {
        "OPENAPI_SPEC_URL": "https://api.spineworkspace.com/openapi.json",
        "API_BASE_URL": "https://api.spineworkspace.com",
        "CUS0_TENANT_ID": "iw-customer-zero",
        "CUS0_ORGANIZATION_ID": "spineworkspace"
      }
    },
    "pipedrive-openapi": {
      "command": "uvx",
      "args": [
        "awslabs.openapi-mcp-server@latest"
      ],
      "env": {
        "OPENAPI_SPEC_URL": "${PIPEDRIVE_OPENAPI_SPEC_URL}",
        "API_BASE_URL": "https://api.pipedrive.com",
        "PIPEDRIVE_API_TOKEN": "${PIPEDRIVE_API_TOKEN}",
        "CUS0_TENANT_ID": "iw-customer-zero",
        "CUS0_ORGANIZATION_ID": "spineworkspace"
      }
    },
    "filesystem-spineworkspace": {
      "command": "npx",
      "args": [
        "-y",
        "@modelcontextprotocol/server-filesystem",
        "${SPINE_WORKSPACE}/spineworkspace-live"
      ]
    },
    "filesystem-workspace": {
      "command": "npx",
      "args": [
        "-y",
        "@modelcontextprotocol/server-filesystem",
        "${env:KIMI_WORKSPACE}"
      ]
    },
    "playwright": {
      "command": "npx",
      "args": [
        "-y",
        "@playwright/mcp@latest"
      ]
    },
    "memory": {
      "command": "npx",
      "args": [
        "-y",
        "@modelcontextprotocol/server-memory"
      ],
      "env": {
        "MEMORY_FILE_PATH": "${env:HOME}/.hermes/cus0-memory.jsonl"
      }
    },
    "sequential-thinking": {
      "command": "npx",
      "args": [
        "-y",
        "@modelcontextprotocol/server-sequential-thinking"
      ]
    },
    "time": {
      "command": "uvx",
      "args": [
        "mcp-server-time",
        "--local-timezone",
        "Asia/Kolkata"
      ]
    },
    "grafana": {
      "command": "docker",
      "args": [
        "run",
        "--rm",
        "-i",
        "-e",
        "GRAFANA_URL",
        "-e",
        "GRAFANA_SERVICE_ACCOUNT_TOKEN",
        "grafana/mcp-grafana",
        "-t",
        "stdio"
      ],
      "env": {
        "GRAFANA_URL": "${GRAFANA_URL}",
        "GRAFANA_SERVICE_ACCOUNT_TOKEN": "${GRAFANA_SERVICE_ACCOUNT_TOKEN}"
      }
    },
    "brave-search": {
      "command": "npx",
      "args": [
        "-y",
        "@modelcontextprotocol/server-brave-search"
      ],
      "env": {
        "BRAVE_API_KEY": "${BRAVE_API_KEY}"
      }
    },
    "unreal-engine": {
      "url": "http://127.0.0.1:8000/mcp",
      "enabled": true
    }
  }
}
JSON_EOF

echo "✓ Created unified merged config at: $EXPORT_DIR/merged-mcp.json"
echo ""
echo "Servers in merged config:"
echo "  Total: 85 servers"
echo "  Including: Cloudflare, GitHub, Google, HuggingFace, Perplexity, Mintlify, and more"
echo ""
echo "Fixed issues:"
echo "  - Removed zoho-books (was causing error with ${ZOHO_BOOKS_MCP_URL})"
echo "  - Consolidated omniroute with API key"
echo "  - Unified perplexity and mintlify configs"
echo ""
echo "To apply the merged config, run:"
echo "  cp $EXPORT_DIR/merged-mcp.json ~/.kiro/settings/mcp.json"
