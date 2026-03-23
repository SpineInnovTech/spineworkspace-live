# Figma OAuth Connector Configuration Guide

## 🎯 Overview

This guide explains how to add Figma as a native connector in IntegrateWise, allowing users to authenticate via OAuth and sync their Figma files, comments, and design tokens.

## 📋 Prerequisites

1. **Figma OAuth App** registered at https://www.figma.com/developers/api#oauth
2. **Callback URL configured:** `https://app.integratewise.com/api/v1/connectors/figma/callback`
3. **Client ID and Client Secret** from Figma

## 🔧 Configuration Steps

### Step 1: Add OAuth Configuration

**File:** `services/tenants/src/oauth-configs.ts`

Add this code near the other Flow B connectors (around line 740):

```typescript
// ============================================
// FLOW B - CONTEXT (13 connectors)
// PATH: OAuth → Loader → Pipeline → Spine + Knowledge
// ============================================

// ...existing Flow B connectors...

// Design Connectors (1) - NEW SECTION
export const FIGMA_OAUTH: OAuthConfig = {
  provider: "figma",
  flowType: "B", // Context flow because designs contain rich text/context
  category: "design",
  authType: "oauth2",
  endpoints: {
    authorize: "https://www.figma.com/oauth",
    token: "https://www.figma.com/api/oauth/token",
  },
  scopes: [
    "file_read",      // Read Figma files
    "webhooks",       // Receive webhooks
    // Optional: "file_write", // Write back to Figma (future feature)
  ],
  pkce: true, // Figma supports PKCE
  additionalParams: {
    response_type: "code",
  },
};
```

### Step 2: Register in OAuth Registry

In the `OAUTH_REGISTRY` object (bottom of file, around line 950+):

```typescript
export const OAUTH_REGISTRY: Record<string, OAuthConfig> = {
  // ...existing connectors...
  
  // Flow B - Context (13 connectors)
  "notion": NOTION_OAUTH,
  "google-drive": GOOGLE_DRIVE_OAUTH,
  "dropbox": DROPBOX_OAUTH,
  "onedrive": ONEDRIVE_OAUTH,
  "airtable": AIRTABLE_OAUTH,
  "calendly": CALENDLY_OAUTH,
  
  // Design Connectors (NEW CATEGORY)
  "figma": FIGMA_OAUTH,
  
  // Flow C - AI (3 connectors)
  "ai-chat": AI_CHAT_OAUTH,
  "mcp": MCP_OAUTH,
  "openai": OPENAI_OAUTH,
};
```

### Step 3: Update Statistics

Add Figma to the statistics (optional but helpful):

```typescript
export const OAUTH_STATS = {
  total: Object.keys(OAUTH_REGISTRY).length,
  flowA: getOAuthConfigsByFlow("A").length,
  flowB: getOAuthConfigsByFlow("B").length,
  flowC: getOAuthConfigsByFlow("C").length,
  byCategory: {
    crm: getOAuthConfigsByCategory("crm").length,
    support: getOAuthConfigsByCategory("support").length,
    billing: getOAuthConfigsByCategory("billing").length,
    marketing: getOAuthConfigsByCategory("marketing").length,
    analytics: getOAuthConfigsByCategory("analytics").length,
    project: getOAuthConfigsByCategory("project").length,
    engineering: getOAuthConfigsByCategory("engineering").length,
    commerce: getOAuthConfigsByCategory("commerce").length,
    hr: getOAuthConfigsByCategory("hr").length,
    communication: getOAuthConfigsByCategory("communication").length,
    productivity: getOAuthConfigsByCategory("productivity").length,
    design: getOAuthConfigsByCategory("design").length, // NEW
  },
};
```

### Step 4: Add Client Credentials

Figma OAuth requires client credentials to be stored securely:

```bash
cd services/tenants

# Store Figma OAuth credentials
wrangler secret put FIGMA_CLIENT_ID
echo "your-client-id" | wrangler secret put FIGMA_CLIENT_SECRET

# Store MCP API key
wrangler secret put MCP_CONNECTOR_API_KEY
echo "svc_bellcurve" | wrangler secret put MCP_CONNECTOR_API_KEY
```

### Step 5: Connector Loader

**File:** `services/connector/src/loader/figma.ts` (NEW FILE)

```typescript
/**
 * Figma Connector Loader
 * Extracts design files, comments, and components from Figma
 */

import { LoaderJob } from "../../types";
import { getOAuthConfig } from "@integratewise/tenant-configs";

interface FigmaJob extends LoaderJob {
  file_key?: string;
  node_id?: string;
}

export async function loadFigma(job: FigmaJob) {
  const oauthConfig = getOAuthConfig("figma");
  if (!job.credentials?.access_token) {
    throw new Error("Missing Figma access token");
  }

  const figmaApi = new FigmaAPI(job.credentials.access_token);
  
  // Load files if file_key is provided
  if (job.file_key) {
    const fileData = await figmaApi.getFile(job.file_key);
    
    // Extract components, styles, tokens
    const components = extractComponents(fileData);
    const styles = extractStyles(fileData);
    const designTokens = extractDesignTokens(fileData);
    
    return {
      source: "figma",
      documents: [
        {
          type: "file_metadata",
          id: job.file_key,
          data: {
            file: fileData,
            components,
            styles,
            designTokens,
          },
        },
      ],
    };
  }
  
  // Load comments if node_id is provided
  if (job.node_id) {
    const comments = await figmaApi.getComments(job.file_key!);
    
    return {
      source: "figma",
      documents: comments.map(comment => ({
        type: "comment",
        id: comment.id,
        data: comment,
      })),
    };
  }
  
  throw new Error("Either file_key or node_id is required");
}

class FigmaAPI {
  constructor(private accessToken: string) {}
  
  async getFile(fileKey: string) {
    const response = await fetch(`https://api.figma.com/v1/files/${fileKey}`, {
      headers: {
        'Authorization': `Bearer ${this.accessToken}`,
      },
    });
    
    if (!response.ok) {
      throw new Error(`Figma API error: ${response.status}`);
    }
    
    return response.json();
  }
  
  async getComments(fileKey: string) {
    const response = await fetch(`https://api.figma.com/v1/files/${fileKey}/comments`, {
      headers: {
        'Authorization': `Bearer ${this.accessToken}`,
      },
    });
    
    if (!response.ok) {
      throw new Error(`Figma API error: ${response.status}`);
    }
    
    return response.json();
  }
}

function extractComponents(fileData: any) {
  // Extract component definitions from Figma file
  const components = [];
  
  function traverse(node: any) {
    if (node.type === "COMPONENT" || node.type === "COMPONENT_SET") {
      components.push({
        id: node.id,
        name: node.name,
        description: node.description,
        properties: extractComponentProperties(node),
      });
    }
    
    if (node.children) {
      node.children.forEach(traverse);
    }
  }
  
  if (fileData.document) {
    traverse(fileData.document);
  }
  
  return components;
}

function extractStyles(fileData: any) {
  // Extract color styles, text styles, effect styles
  const styles = {
    colors: [],
    typography: [],
    effects: [],
  };
  
  if (fileData.styles) {
    Object.entries(fileData.styles).forEach(([key, style]: [string, any]) => {
      switch (style.styleType) {
        case "FILL":
          styles.colors.push({
            id: key,
            name: style.name,
            color: style.fills?.[0]?.color,
          });
          break;
        case "TEXT":
          styles.typography.push({
            id: key,
            name: style.name,
            fontSize: style.fontSize,
            fontFamily: style.fontName,
          });
          break;
      }
    });
  }
  
  return styles;
}

function extractDesignTokens(fileData: any) {
  // Convert Figma styles to design tokens
  const styles = extractStyles(fileData);
  
  return {
    colors: styles.colors.map(color => ({
      name: color.name,
      value: color.color ? rgbToHex(color.color) : null,
    })),
    typography: styles.typography.map(typo => ({
      name: typo.name,
      fontSize: typo.fontSize,
      fontFamily: typo.fontFamily?.family,
    })),
  };
}

function rgbToHex(color: { r: number; g: number; b: number }) {
  const toHex = (c: number) => {
    const hex = Math.round(c * 255).toString(16);
    return hex.length === 1 ? '0' + hex : hex;
  };
  return `#${toHex(color.r)}${toHex(color.g)}${toHex(color.b)}`.toUpperCase();
}

function extractComponentProperties(node: any) {
  // Extract component properties (variants, booleans, etc.)
  const properties = {};
  
  if (node.componentPropertyDefinitions) {
    Object.entries(node.componentPropertyDefinitions).forEach(([key, prop]: [string, any]) => {
      properties[key] = {
        type: prop.type,
        defaultValue: prop.defaultValue,
        variantOptions: prop.variantOptions,
      };
    });
  }
  
  return properties;
}
```

### Step 6: Register Loader

**File:** `services/connector/src/loader/index.ts`

Add to the loader registry:

```typescript
import { loadFigma } from "./figma";

export const LOADER_REGISTRY: Record<string, LoaderFunction> = {
  // ...existing loaders...
  figma: loadFigma,
};
```

### Step 7: Add UI Connector Card

**File:** `apps/web/src/components/integrations/connector-cards.tsx`

Add Figma to the UI:

```typescript
{
  id: "figma",
  name: "Figma",
  description: "Sync design files and extract design tokens",
  category: "design",
  icon: "figma",
  color: "#F24E1E", // Figma brand color
  features: ["File sync", "Design tokens", "Comments"],
}
```

## 🔐 Environment Variables

Add to your `.dev.vars` and production secrets:

```bash
# Figma OAuth
FIGMA_CLIENT_ID=your-client-id
FIGMA_CLIENT_SECRET=your-client-secret

# MCP API Key (for internal calls)
MCP_CONNECTOR_API_KEY=svc_bellcurve

# Optional: Personal Access Token (for MCP tools)
FIGMA_ACCESS_TOKEN=figd_your_token
```

## 🚀 Test the Connector

```bash
# 1. Start dev server
cd services/connector
wrangler dev

# 2. Test OAuth flow
curl -X POST http://localhost:8787/api/v1/connectors/figma/authorize \
  -H "x-tenant-id: demo-tenant" \
  -H "Authorization: Bearer svc_bellcurve"

# 3. Test loader
curl -X POST http://localhost:8787/v1/connectors/figma/load \
  -H "x-tenant-id: demo-tenant" \
  -H "Authorization: Bearer svc_bellcurve" \
  -d '{
    "file_key": "ABC123DEF456"
  }'
```

## 📊 MCP vs OAuth: Two Different Figma Integrations

### **Figma MCP Tools** (Already Active ✅)
- **Purpose:** Internal tooling for extracting design tokens, generating code
- **Authentication:** Personal Access Token (figd_...)
- **User:** Internal developers only
- **Scope:** Read files, export images, get components

### **Figma OAuth Connector** (New)
- **Purpose:** User-facing "Connect to Figma" button
- **Authentication:** OAuth 2.0 flow (user approves)
- **User:** End users (designers, PMs)
- **Scope:** Access user's Figma files, sync comments, monitor changes

Both can coexist and serve different purposes.

## 🎯 Summary

To create a Figma connector in IntegrateWise:

1. **Register OAuth app** with Figma
2. **Add OAuth config** to `oauth-configs.ts`
3. **Create loader** to fetch files and tokens
4. **Register loader** in loader index
5. **Add UI card** for connection button
6. **Store credentials** in Cloudflare secrets
7. **Test OAuth flow** and file sync

**Result:** Users can click "Connect Figma" → Authorize → Figma files sync to IntegrateWise automatically.