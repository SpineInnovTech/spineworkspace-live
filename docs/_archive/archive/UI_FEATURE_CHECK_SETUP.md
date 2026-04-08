# UI Feature Check — Setup Guide

> **Enable Figma Dev Sync & UI Validation for IntegrateWise**

---

## 🎯 Overview

This guide enables UI feature checking through multiple pathways:

1. **Figma MCP (Recommended)** — Direct Figma API integration
2. **Figma Dev Mode** — Developer handoff inspection
3. **Playwright Visual Testing** — Automated screenshot comparison
4. **Storybook** — Component isolation & documentation

---

## ✅ Option 1: Figma MCP (Already Implemented)

**Status:** ✅ Fully configured in `.cursor/mcp.json`

### What's Available

| Tool | Purpose | Status |
|------|---------|--------|
| `figma.get_file` | Fetch file structure | ✅ Ready |
| `figma.get_components` | List design system | ✅ Ready |
| `figma.get_node` | Inspect specific elements | ✅ Ready |
| `figma.export_image` | Generate assets | ✅ Ready |
| `figma.get_comments` | Review feedback | ✅ Ready |

### How to Enable

**Step 1: Get Figma Token**
```bash
# Visit: https://www.figma.com/developers/api#access-tokens
# Generate Personal Access Token
# Copy token to clipboard
```

**Step 2: Configure Cursor (One-time setup)**
```bash
# In Cursor IDE:
# 1. Open Command Palette (Cmd+Shift+P)
# 2. Type "MCP: Add Server"
# 3. Select "figma" from list
# 4. Paste your Figma token when prompted
```

**Step 3: Use in Chat**
```
@figma Can you check the design for the onboarding flow?
@figma Get file structure for abc123xyz
@figma Export hero section as PNG
```

### Cloud MCP Service (Production)

**Endpoint:** `https://mcp.integratewise.ai`

**Authentication:**
```bash
# Test connectivity
curl https://mcp.integratewise.ai/test/figma \
  -H "Authorization: Bearer ${MCP_CONNECTOR_API_KEY}"
```

**Tools Available:**
- `figma.get_file` — File metadata & nodes
- `figma.get_components` — Design system components
- `figma.get_node` — Specific element inspection
- `figma.export_image` — Asset generation
- `figma.get_comments` — Review comments

---

## 🔧 Option 2: Figma Dev Mode Integration

### What It Does
Enables direct inspection of Figma designs within the development workflow.

### Setup Steps

**Step 1: Enable Dev Mode in Figma**
```
1. Open your Figma file
2. Click "Dev Mode" toggle (top-right)
3. Select "Ready for dev" frames
```

**Step 2: VS Code Extension (Optional)**
```bash
# Install Figma for VS Code
# Extensions → Search "Figma" → Install
# Login with Figma account
# Access designs directly in IDE sidebar
```

**Step 3: Browser Extension**
```bash
# Chrome/Firefox: "Figma Dev Mode" extension
# Shows CSS/properties when hovering Figma elements
```

### Dev Mode Features

| Feature | Use Case |
|---------|----------|
| Inspect | View CSS properties, spacing, colors |
| Copy CSS | One-click copy styles |
| Assets | Export icons, images |
| Comments | See design feedback |
| Variables | Access design tokens |

---

## 🎭 Option 3: Playwright Visual Testing

### Setup

**Install Playwright (already in project):**
```bash
pnpm add -D @playwright/test
pnpm exec playwright install
```

**Create Visual Test:**
```typescript
// apps/web/e2e/visual.spec.ts
import { test, expect } from '@playwright/test';

test.describe('Visual Regression', () => {
  test('workspace shell matches design', async ({ page }) => {
    await page.goto('/app');
    await page.waitForSelector('[data-testid="workspace-shell"]');
    
    // Compare screenshot
    await expect(page).toHaveScreenshot('workspace-shell.png', {
      maxDiffPixels: 100
    });
  });
  
  test('onboarding flow screens', async ({ page }) => {
    const steps = ['welcome', 'profile', 'connectors', 'goals'];
    
    for (const step of steps) {
      await page.goto(`/app/onboarding?step=${step}`);
      await expect(page).toHaveScreenshot(`onboarding-${step}.png`);
    }
  });
});
```

**Run Tests:**
```bash
# Update snapshots (baseline)
pnpm --filter @integratewise/web test:e2e --update-snapshots

# Compare against baseline
pnpm --filter @integratewise/web test:e2e
```

**Figma Comparison:**
```bash
# Export Figma frames as PNG
# Place in: apps/web/e2e/figma-baseline/
# Run: pnpm test:e2e --config=figma-comparison.config.ts
```

---

## 📚 Option 4: Storybook (Component Gallery)

### Setup

**Install Storybook:**
```bash
cd apps/web
pnpm dlx storybook@latest init
```

**Create Stories:**
```typescript
// src/components/workspace/workspace-shell.stories.tsx
import type { Meta, StoryObj } from '@storybook/react';
import { WorkspaceShellNew } from './workspace-shell-new';

const meta: Meta<typeof WorkspaceShellNew> = {
  title: 'Workspace/Shell',
  component: WorkspaceShellNew,
  parameters: {
    layout: 'fullscreen',
    figma: {
      component: 'https://www.figma.com/file/ABC123/Workspace-Shell',
    },
  },
};

export default meta;

export const CustomerSuccess: StoryObj = {
  args: {
    domain: 'CUSTOMER_SUCCESS',
    userName: 'Test User',
  },
};

export const Sales: StoryObj = {
  args: {
    domain: 'SALES',
    userName: 'Sales Rep',
  },
};
```

**Figma Plugin:**
```bash
# Install storybook-addon-designs
pnpm add -D @storybook/addon-designs

# Links stories directly to Figma frames
```

**Run Storybook:**
```bash
pnpm --filter @integratewise/web storybook
# Opens http://localhost:6006
```

---

## 🔄 Recommended Workflow

### Daily Development
```
1. Design Review (Figma Dev Mode)
   → Open Figma file in Dev Mode
   → Inspect element properties
   → Copy CSS/spacing values

2. Implementation (Cursor + MCP)
   → @figma Get design specifications
   → Implement component
   → @figma Verify against design

3. Validation (Playwright)
   → Write visual test
   → Run: pnpm test:e2e
   → Review diffs

4. Documentation (Storybook)
   → Add component story
   → Link to Figma frame
   → Document props/variants
```

### Design-to-Code Workflow
```
┌─────────────┐     ┌──────────────┐     ┌──────────────┐
│   Figma     │────▶│  Figma MCP   │────▶│  Cursor IDE  │
│  (Design)   │     │  (Extract)   │     │  (Implement) │
└─────────────┘     └──────────────┘     └──────────────┘
                                                │
                                                ▼
┌─────────────┐     ┌──────────────┐     ┌──────────────┐
│   Design    │◀────│   Compare    │◀────│  Playwright  │
│  (Approve)  │     │   (Validate) │     │  (Screenshot)│
└─────────────┘     └──────────────┘     └──────────────┘
```

---

## 🚀 Quick Start Commands

### Enable Figma MCP
```bash
# 1. Get token from Figma
open https://www.figma.com/developers/api#access-tokens

# 2. Configure in Cursor
# Cmd+Shift+P → "MCP: Add Server" → figma

# 3. Test
@figma Get file structure for abc123xyz
```

### Run Visual Tests
```bash
# Baseline
pnpm --filter @integratewise/web test:e2e --update-snapshots

# Compare
pnpm --filter @integratewise/web test:e2e

# UI mode
pnpm --filter @integratewise/web test:e2e --ui
```

### Start Storybook
```bash
pnpm --filter @integratewise/web storybook
# http://localhost:6006
```

---

## 📊 Comparison Matrix

| Feature | Figma MCP | Figma Dev Mode | Playwright | Storybook |
|---------|-----------|----------------|------------|-----------|
| **Live Design Access** | ✅ | ✅ | ❌ | ❌ |
| **Automated Testing** | ❌ | ❌ | ✅ | ⚠️ (Chromatic) |
| **Component Isolation** | ❌ | ❌ | ❌ | ✅ |
| **Documentation** | ❌ | ❌ | ❌ | ✅ |
| **CI/CD Integration** | ⚠️ | ❌ | ✅ | ✅ |
| **Design Tokens** | ✅ | ✅ | ❌ | ⚠️ |
| **Comment Sync** | ✅ | ✅ | ❌ | ❌ |

---

## 🎯 Recommended Setup

### Minimal (Quick Start)
```bash
# Enable Figma MCP only
# → Immediate design access
# → @figma commands in chat
```

### Standard (Recommended)
```bash
# Figma MCP + Playwright
# → Design access
# → Visual regression testing
# → CI/CD integration
```

### Complete (Full Coverage)
```bash
# Figma MCP + Playwright + Storybook
# → Design access
# → Visual testing
# → Component documentation
# → Design system governance
```

---

## 🔐 Security Notes

### Figma Token
- Use read-only token when possible
- Store in Cursor MCP config (encrypted)
- Rotate token quarterly
- Never commit token to repo

### MCP Service
- JWT authentication required
- Tenant isolation enforced
- Rate limiting: 300 req/min (standard)

---

## 📚 Resources

- [Figma API Docs](https://www.figma.com/developers/api)
- [MCP Protocol](https://modelcontextprotocol.io/)
- [Playwright Visual Testing](https://playwright.dev/docs/test-snapshots)
- [Storybook Figma Plugin](https://storybook.js.org/addons/storybook-addon-designs)

---

**Status:** Figma MCP ✅ Ready | Playwright ✅ Configured | Storybook ⏳ Optional

**Next Steps:** Choose your workflow level (Minimal/Standard/Complete) and run setup commands.
