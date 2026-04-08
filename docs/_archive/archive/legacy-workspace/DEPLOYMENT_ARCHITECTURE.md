# Deployment Architecture - Monorepo Verification

## ✅ Architecture Confirmed

### Monorepo Structure
```
integratewise-monorepo/
├── apps/
│   ├── integrationwise-os/     # ✅ ONLY DEPLOYED PROJECT
│   ├── hub-frontend-app/       # ❌ Internal (not deployed)
│   ├── integratewise-core-engine/  # ❌ Internal (not deployed)
│   └── integratewise-webhooks/     # ❌ Cloudflare Workers (not deployed)
└── packages/                    # Shared dependencies
```

---

## 🎯 Deployment Configuration

### ✅ Single Deployment Target

**Project:** AI Workspace (`integrationwise-os`)  
**Deployment Platform:** Vercel  
**Marketing Website:** Separate repository (not in this monorepo)

### Root `vercel.json` Configuration

```json
{
  "framework": "nextjs",
  "buildCommand": "pnpm turbo build --filter=@integratewise/os...",
  "outputDirectory": "apps/integrationwise-os/.next",
  "ignoreCommand": "npx turbo-ignore"
}
```

**What this does:**
- ✅ Only builds `@integratewise/os` (AI workspace)
- ✅ Includes dependencies from `packages/*`
- ✅ Skips other apps automatically
- ✅ Uses Turbo monorepo build system

### Build Process

1. **Trigger:** Code push to repository
2. **Check:** `turbo-ignore` verifies if `apps/integrationwise-os` changed
3. **Build:** `pnpm turbo build --filter=@integratewise/os...`
   - Builds `integrationwise-os` + required packages
   - Skips `hub-frontend-app`, `core-engine`, `webhooks`
4. **Deploy:** Outputs `apps/integrationwise-os/.next` to Vercel

---

## ❌ What's NOT Deployed

### 1. Marketing Website
- **Status:** Separate repository/project
- **Location:** Not in this monorepo
- **Deployment:** Independent deployment

### 2. Hub Frontend App
- **Status:** Internal development tool
- **Location:** `apps/hub-frontend-app`
- **Deployment:** Not deployed (local dev only)

### 3. Core Engine
- **Status:** Backend API service
- **Location:** `apps/integratewise-core-engine`
- **Deployment:** Not deployed via Vercel (may deploy separately)

### 4. Webhooks
- **Status:** Cloudflare Workers
- **Location:** `apps/integratewise-webhooks`
- **Deployment:** Cloudflare Workers platform (not Vercel)

---

## ✅ Verification

### Monorepo Configuration
- ✅ `pnpm-workspace.yaml` - Workspaces configured
- ✅ `turbo.json` - Build system configured
- ✅ `package.json` - Root package with workspace refs

### Deployment Configuration
- ✅ Root `vercel.json` - Points to `integrationwise-os`
- ✅ Build command uses Turbo filter
- ✅ Output directory correct
- ✅ Ignore command configured

### Exclusions
- ✅ `.vercelignore` - Excludes non-deployed apps
- ✅ Other apps' vercel.json files ignored

---

## 📋 Summary

**Deployed:** Only `apps/integrationwise-os` (AI Workspace)  
**Marketing Website:** Separate repository (not in monorepo)  
**Architecture:** ✅ Monorepo with single deployment target  
**Status:** ✅ Configuration correct

---

**Last Verified:** $(date)  
**Status:** ✅ Verified and Correct
