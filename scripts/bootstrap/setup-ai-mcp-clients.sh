#!/bin/bash
# Wire SpineWorkspace MCP into local AI tool configs (Kiro, Kimi, shell env).
set -euo pipefail

REPO="$(cd "$(dirname "$0")/../.." && pwd)"
BRIDGE="$REPO/scripts/spineworkspace-mcp-bridge.mjs"
MCP_URL="https://mcp.spineworkspace.com"
TENANT_ID="${SPINEWORKSPACE_TENANT_ID:-spineworkspace}"

echo "🔗 SpineWorkspace MCP — AI client setup"
echo ""

# 1. OAuth token → ~/.spineworkspace-mcp.env
"$REPO/scripts/mcp-get-token.sh" --write-env
# shellcheck disable=SC1091
source "${HOME}/.spineworkspace-mcp.env"
echo ""

# 2. Shell profile hook (idempotent)
PROFILE="${HOME}/.zshrc"
MARKER="# SpineWorkspace MCP OAuth"
if ! grep -q "$MARKER" "$PROFILE" 2>/dev/null; then
  cat >> "$PROFILE" <<'EOF'

# SpineWorkspace MCP OAuth
[ -f ~/.spineworkspace-mcp.env ] && source ~/.spineworkspace-mcp.env
EOF
  echo "✅ Added source hook to ~/.zshrc"
else
  echo "✅ ~/.zshrc already sources ~/.spineworkspace-mcp.env"
fi
echo ""

# 3. Kiro — HTTP OAuth MCP (like Figma) + stdio bridge fallback
KIRO_CFG="${HOME}/.kiro/settings/mcp.json"
mkdir -p "$(dirname "$KIRO_CFG")"
if [ -f "$KIRO_CFG" ]; then
  python3 - <<'PY' "$KIRO_CFG" "$BRIDGE" "$MCP_URL"
import json, sys
path, bridge, mcp_url = sys.argv[1:4]
with open(path) as f:
    cfg = json.load(f)
servers = cfg.setdefault("mcpServers", {})
servers["spineworkspace"] = {
    "type": "http",
    "url": f"{mcp_url}/mcp",
    "autoApprove": [
        "kb.list_recent", "kb.get_artifact", "kb.search", "kb.topic_list",
        "memory.read_conversational", "memory.search_org", "memory.read_personal",
        "book.get_episodes", "book.get_episode", "book.search_by_entity",
    ],
}
servers["spineworkspace-cloud"] = {
    "command": "node",
    "args": [bridge],
    "env": {
        "SPINEWORKSPACE_MCP_URL": mcp_url,
        "SPINEWORKSPACE_MCP_TOKEN": "${SPINEWORKSPACE_MCP_TOKEN}",
        "SPINEWORKSPACE_TENANT_ID": "${SPINEWORKSPACE_TENANT_ID}",
    },
    "autoApprove": servers.get("spineworkspace-cloud", {}).get("autoApprove", [
        "kb.list_recent", "kb.get_artifact", "kb.search", "kb.topic_list",
        "memory.read_conversational", "memory.search_org",
    ]),
}
with open(path, "w") as f:
    json.dump(cfg, f, indent=2)
    f.write("\n")
print(f"Updated {path}")
PY
else
  echo "⚠️  Kiro config not found at $KIRO_CFG — skip"
fi
echo ""

# 4. Kimi — stdio bridge (no native OAuth HTTP yet)
KIMI_CFG="${HOME}/.kimi/mcp.json"
mkdir -p "$(dirname "$KIMI_CFG")"
python3 - <<'PY' "$KIMI_CFG" "$BRIDGE" "$MCP_URL"
import json, sys, os
path, bridge, mcp_url = sys.argv[1:4]
cfg = {}
if os.path.exists(path):
    with open(path) as f:
        cfg = json.load(f)
servers = cfg.setdefault("mcpServers", {})
servers["spineworkspace"] = {
    "command": "node",
    "args": [bridge],
    "env": {
        "SPINEWORKSPACE_MCP_URL": mcp_url,
        "SPINEWORKSPACE_MCP_TOKEN": "${SPINEWORKSPACE_MCP_TOKEN}",
        "SPINEWORKSPACE_TENANT_ID": "${SPINEWORKSPACE_TENANT_ID}",
    },
}
with open(path, "w") as f:
    json.dump(cfg, f, indent=2)
    f.write("\n")
print(f"Updated {path}")
PY
echo ""

# 5. Cursor (project) — write .cursor/mcp.json + .vscode/mcp.json (stdio bridge + cursor-iw)
for CURSOR_MCP in "$REPO/.cursor/mcp.json" "$REPO/.vscode/mcp.json"; do
  mkdir -p "$(dirname "$CURSOR_MCP")"
  python3 - <<'PY' "$CURSOR_MCP" "$BRIDGE" "$MCP_URL"
import json, sys, os
path, bridge, mcp_url = sys.argv[1:4]
cfg = {}
if os.path.exists(path):
    with open(path) as f:
        try:
            cfg = json.load(f)
        except Exception:
            cfg = {}
# Support both Cursor (mcpServers) and VSCode-style (servers) shapes
key = "mcpServers" if "mcpServers" in cfg or not cfg.get("servers") else "servers"
servers = cfg.setdefault(key, {})
servers["spineworkspace"] = {
    "command": "node",
    "args": [bridge] if key == "mcpServers" else ["scripts/spineworkspace-mcp-bridge.mjs"],
    "env": {
        "SPINEWORKSPACE_MCP_URL": mcp_url,
        "SPINEWORKSPACE_TENANT_ID": "spineworkspace",
        "SPINEWORKSPACE_CLIENT_ID": "cursor-iw",
    },
}
# Also keep a -full variant for governed writes when user explicitly enables
servers["spineworkspace-full"] = {
    "command": "node",
    "args": [bridge] if key == "mcpServers" else ["scripts/spineworkspace-mcp-bridge.mjs"],
    "env": {
        "SPINEWORKSPACE_MCP_URL": mcp_url,
        "SPINEWORKSPACE_TENANT_ID": "spineworkspace",
        "SPINEWORKSPACE_CLIENT_ID": "cursor-iw",
    },
}
with open(path, "w") as f:
    json.dump(cfg, f, indent=2)
    f.write("\n")
print(f"Updated {path}")
PY
done
echo ""

# 6. OpenCode — update its JSON configs (stdio bridge)
for OPENCODE_CFG in "${HOME}/.config/opencode/opencode.json" "${HOME}/.opencode/opencode.json"; do
  if [ -f "$OPENCODE_CFG" ] || [ "$OPENCODE_CFG" = "${HOME}/.config/opencode/opencode.json" ]; then
    mkdir -p "$(dirname "$OPENCODE_CFG")"
    python3 - <<'PY' "$OPENCODE_CFG" "$BRIDGE" "$MCP_URL"
import json, sys, os
path, bridge, mcp_url = sys.argv[1:4]
cfg = {}
if os.path.exists(path):
    with open(path) as f:
        try:
            cfg = json.load(f)
        except Exception:
            cfg = {}
mcp = cfg.setdefault("mcp", {})
mcp["spineworkspace"] = {
    "command": "node",
    "args": [bridge],
    "env": {
        "SPINEWORKSPACE_MCP_URL": mcp_url,
        "SPINEWORKSPACE_TENANT_ID": "spineworkspace",
        "SPINEWORKSPACE_CLIENT_ID": "cursor-iw",
    },
    "enabled": True,
}
with open(path, "w") as f:
    json.dump(cfg, f, indent=2)
    f.write("\n")
print(f"Updated {path}")
PY
  fi
done
echo ""

# 6b. Codex.app (OpenAI Codex desktop) — write mcp.json in its support dir (Chromium profile style, mcpServers)
CODEX_MCP_DIR="${HOME}/Library/Application Support/Codex"
mkdir -p "$CODEX_MCP_DIR"
python3 - <<'PY' "$CODEX_MCP_DIR/mcp.json" "$BRIDGE" "$MCP_URL"
import json, sys
path, bridge, mcp_url = sys.argv[1:4]
cfg = {"mcpServers": {}}
try:
    with open(path) as f:
        cfg = json.load(f)
except:
    pass
cfg.setdefault("mcpServers", {})["spineworkspace"] = {
    "name": "SpineWorkspace (Codex)",
    "command": "node",
    "args": [bridge],
    "env": {
        "SPINEWORKSPACE_MCP_URL": mcp_url,
        "SPINEWORKSPACE_TENANT_ID": "spineworkspace",
        "SPINEWORKSPACE_CLIENT_ID": "cursor-iw",
        "NODE_ENV": "production"
    },
    "autoApprove": [
        "kb.list_recent", "kb.get_artifact", "kb.search", "kb.topic_list",
        "memory.read_conversational", "memory.search_org",
        "spine.entity.get", "spine.entity.list", "spine.entity.search",
        "signal.list", "proposal.list", "search.semantic"
    ],
    "disabled": False,
    "description": "Bridge to SpineWorkspace Continuity Bridge. Follow IW Agent Continuity Protocol (declare read, use handoffs, KANBAN, bridge only)."
}
with open(path, "w") as f:
    json.dump(cfg, f, indent=2)
    f.write("\n")
print(f"Updated {path}")
PY
echo " (Codex profile dir: $CODEX_MCP_DIR ; app: /Applications/Codex.app ; restart Codex after changes)"
echo ""

# 7. Verify
echo "🧪 Verifying connection..."
"$REPO/scripts/test-mcp-oauth.sh"
echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "Done. Restart your AI tools, then:"
echo ""
echo "  Cursor / VS Code  → project .cursor/mcp.json or .vscode/mcp.json server \"spineworkspace\""
echo "                    → uses cursor-iw client + bridge (auto token)"
echo ""
echo "  OpenCode          → ~/.config/opencode/opencode.json  (and ~/.opencode)"
echo "                    → uses stdio bridge + cursor-iw"
echo "  Codex.app         → ~/Library/Application Support/Codex/mcp.json"
echo "                    → uses stdio bridge + cursor-iw (auto-written by setup)"
echo ""
echo "  Kiro              → server \"spineworkspace\" (HTTP OAuth)"
echo "                    → or \"spineworkspace-cloud\" (stdio bridge)"
echo ""
echo "  Kimi              → server \"spineworkspace\" (stdio bridge)"
echo ""
echo "  Token refresh     → ./scripts/mcp-get-token.sh --write-env"
echo "  (Note: bridge does not need the token env; it fetches via client_id)"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"