#!/bin/bash
# Figma MCP Setup Script

set -e

echo "🔐 Figma MCP Configuration Setup"
echo "==================================="
echo ""

# Check if wrangler is installed
if ! command -v wrangler &> /dev/null; then
    echo "❌ Wrangler CLI not found. Install with: npm install -g wrangler"
    exit 1
fi

# Check if we're in the right directory
if [ ! -f "wrangler.toml" ]; then
    echo "❌ Must run from services/mcp-connector directory"
    exit 1
fi

echo "📋 Step 1: Get Figma Personal Access Token"
echo "   1. Go to https://www.figma.com/developers/api#access-tokens"
echo "   2. Generate a new token (starts with figd_)"
echo "   3. Copy it to clipboard"
echo ""

read -p "📝 Paste your Figma token: " FIGMA_TOKEN

if [[ ! "$FIGMA_TOKEN" =~ ^figd_ ]]; then
    echo "❌ Invalid token format. Must start with 'figd_'"
    exit 1
fi

echo ""
echo "🔑 Step 2: Setting secrets in Cloudflare..."

# Set Figma token
echo "$FIGMA_TOKEN" | wrangler secret put FIGMA_ACCESS_TOKEN

# Set MCP API key (using production value)
echo "svc_bellcurve" | wrangler secret put MCP_CONNECTOR_API_KEY

echo ""
echo "✅ Secrets configured successfully!"
echo ""
echo "🚀 Step 3: Deploying MCP Connector..."
wrangler deploy

echo ""
echo "✨ Done! Figma MCP tools are now active."
echo ""
echo "📝 To verify, run:"
echo "   curl https://integratewise-mcp-connector.your-subdomain.workers.dev/health"
echo ""
echo "🔍 Check that figma.* tools appear in the tools list."
