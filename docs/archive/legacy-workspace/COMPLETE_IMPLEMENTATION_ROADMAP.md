# IntegrateWise Complete Implementation Roadmap

**Date:** 2026-01-20
**Version:** 11.0 FINAL
**Repository:** `integratewise-ai-workspace`
**Branch:** `consolidation/monorepo-v11-features`

---

## Table of Contents

1. [Complete Repository Structure](#1-complete-repository-structure)
2. [Phase 1: SPINE Schema (Week 1)](#2-phase-1-spine-schema)
3. [Phase 2: Stage 2 Loader (Weeks 2-3)](#3-phase-2-stage-2-loader)
4. [Phase 3: Memory Layer (Weeks 4-5)](#4-phase-3-memory-layer)
5. [Phase 4: OAuth Connectors (Weeks 6-7)](#5-phase-4-oauth-connectors)
6. [Phase 5: n8n Workflows (Weeks 8-9)](#6-phase-5-n8n-workflows)
7. [Phase 6: Brain Agent (Weeks 10-11)](#7-phase-6-brain-agent)
8. [Phase 7: Domain Views (Weeks 12-15)](#8-phase-7-domain-views)
9. [Phase 8: Loop/Repeat Engine (Week 16)](#9-phase-8-loop-repeat-engine)
10. [Implementation Checklist](#10-implementation-checklist)

---

## 1. Complete Repository Structure

```
integratewise-ai-workspace/
│
├── ROOT CONFIG
│   ├── turbo.json                          # ✅ EXISTS
│   ├── pnpm-workspace.yaml                 # ✅ EXISTS
│   ├── package.json                        # ✅ EXISTS
│   ├── tsconfig.base.json                  # ✅ EXISTS
│   ├── tsconfig.json                       # ✅ EXISTS
│   ├── tailwind.config.ts                  # ✅ EXISTS
│   ├── .env.example                        # ✅ EXISTS
│   ├── .gitignore                          # ✅ EXISTS
│   └── README.md                           # ✅ EXISTS
│
├── apps/
│   │
│   ├── integrationwise-os/                 # MAIN APP
│   │   ├── package.json                    # ✅ EXISTS
│   │   ├── next.config.js                  # ✅ EXISTS
│   │   ├── tailwind.config.ts              # ✅ EXISTS
│   │   ├── tsconfig.json                   # ✅ EXISTS
│   │   │
│   │   ├── app/                            # NEXT.JS APP ROUTER
│   │   │   ├── layout.tsx                  # ✅ EXISTS
│   │   │   ├── page.tsx                    # ✅ EXISTS
│   │   │   ├── globals.css                 # ✅ EXISTS
│   │   │   ├── error.tsx                   # ✅ EXISTS
│   │   │   ├── not-found.tsx               # ✅ EXISTS
│   │   │   │
│   │   │   ├── (auth)/                     # AUTH ROUTES
│   │   │   │   ├── layout.tsx              # ✅ EXISTS
│   │   │   │   ├── login/page.tsx          # ✅ EXISTS
│   │   │   │   ├── signup/page.tsx         # ✅ EXISTS
│   │   │   │   └── signup-success/page.tsx # ✅ EXISTS
│   │   │   │
│   │   │   ├── auth/                       # AUTH UTILITIES
│   │   │   │   ├── callback/route.ts       # ✅ EXISTS
│   │   │   │   ├── error/page.tsx          # ✅ EXISTS
│   │   │   │   ├── forgot-password/page.tsx# ✅ EXISTS
│   │   │   │   ├── reset-password/page.tsx # ✅ EXISTS
│   │   │   │   └── sign-up-success/page.tsx# ✅ EXISTS
│   │   │   │
│   │   │   ├── (app)/                      # CORE APP
│   │   │   │   ├── layout.tsx              # ✅ EXISTS
│   │   │   │   ├── dashboard/page.tsx      # ✅ EXISTS
│   │   │   │   ├── loader/page.tsx         # ✅ EXISTS
│   │   │   │   ├── profile/page.tsx        # ✅ EXISTS
│   │   │   │   └── settings/page.tsx       # ✅ EXISTS
│   │   │   │
│   │   │   ├── (personal)/                 # VISIONARY/SELF
│   │   │   │   ├── layout.tsx              # ✅ EXISTS
│   │   │   │   ├── home/page.tsx           # ✅ EXISTS
│   │   │   │   ├── today/page.tsx          # ✅ EXISTS → UPGRADE
│   │   │   │   ├── goals/page.tsx          # ✅ EXISTS
│   │   │   │   └── knowledge/page.tsx      # ✅ EXISTS
│   │   │   │
│   │   │   ├── (business)/                 # MISSIONARY
│   │   │   │   ├── layout.tsx              # ✅ EXISTS
│   │   │   │   ├── clients/page.tsx        # ✅ EXISTS
│   │   │   │   ├── metrics/page.tsx        # ✅ EXISTS
│   │   │   │   ├── pipeline/page.tsx       # ✅ EXISTS
│   │   │   │   ├── projects/page.tsx       # ✅ EXISTS
│   │   │   │   └── spend/page.tsx          # ✅ EXISTS
│   │   │   │
│   │   │   ├── (cs)/                       # CUSTOMER SUCCESS
│   │   │   │   ├── layout.tsx              # ✅ EXISTS
│   │   │   │   ├── accounts/page.tsx       # ✅ EXISTS → UPGRADE
│   │   │   │   ├── risks/page.tsx          # ✅ EXISTS
│   │   │   │   ├── tam/page.tsx            # ✅ EXISTS
│   │   │   │   └── war-room/page.tsx       # ✅ EXISTS
│   │   │   │
│   │   │   ├── cs/                         # CS DETAIL ROUTES
│   │   │   │   ├── page.tsx                # ✅ EXISTS
│   │   │   │   ├── accounts/
│   │   │   │   │   ├── page.tsx            # ✅ EXISTS
│   │   │   │   │   └── [id]/page.tsx       # ✅ EXISTS → UPGRADE
│   │   │   │   ├── contacts/page.tsx       # ✅ EXISTS → UPGRADE
│   │   │   │   ├── meetings/page.tsx       # ✅ EXISTS → UPGRADE
│   │   │   │   ├── risks/page.tsx          # 🆕 CREATE
│   │   │   │   ├── renewals/page.tsx       # 🆕 CREATE
│   │   │   │   └── health/page.tsx         # 🆕 CREATE
│   │   │   │
│   │   │   ├── cockpit/page.tsx            # ✅ EXISTS → UPGRADE
│   │   │   ├── governance/page.tsx         # ✅ EXISTS → UPGRADE
│   │   │   ├── architecture/page.tsx       # ✅ EXISTS → UPGRADE
│   │   │   ├── data-flow/page.tsx          # ✅ EXISTS → UPGRADE
│   │   │   ├── release-control/page.tsx    # ✅ EXISTS → UPGRADE
│   │   │   │
│   │   │   ├── iq-hub/page.tsx             # ✅ EXISTS
│   │   │   ├── brainstorming/page.tsx      # ✅ EXISTS
│   │   │   ├── ai-loader/page.tsx          # ✅ EXISTS
│   │   │   ├── normalize/page.tsx          # ✅ EXISTS
│   │   │   │
│   │   │   ├── tasks/page.tsx              # ✅ EXISTS
│   │   │   ├── leads/page.tsx              # ✅ EXISTS
│   │   │   ├── deals/page.tsx              # ✅ EXISTS
│   │   │   ├── campaigns/page.tsx          # ✅ EXISTS
│   │   │   ├── content/page.tsx            # ✅ EXISTS
│   │   │   ├── sales/page.tsx              # ✅ EXISTS
│   │   │   ├── strategy/page.tsx           # ✅ EXISTS
│   │   │   │
│   │   │   ├── practitioners/              # 🆕 13 DOMAIN VIEWS
│   │   │   │   ├── layout.tsx              # 🆕 CREATE
│   │   │   │   ├── research/page.tsx       # 🆕 CREATE
│   │   │   │   ├── development/page.tsx    # 🆕 CREATE
│   │   │   │   ├── marketing/page.tsx      # 🆕 CREATE
│   │   │   │   ├── sales/page.tsx          # 🆕 CREATE
│   │   │   │   ├── finance/page.tsx        # 🆕 CREATE
│   │   │   │   ├── strategy/page.tsx       # 🆕 CREATE
│   │   │   │   ├── customer-success/page.tsx # 🆕 CREATE
│   │   │   │   ├── employee-relations/page.tsx # 🆕 CREATE
│   │   │   │   ├── freelancers/page.tsx    # 🆕 CREATE
│   │   │   │   ├── institutions/page.tsx   # 🆕 CREATE
│   │   │   │   ├── educators/page.tsx      # 🆕 CREATE
│   │   │   │   ├── management/page.tsx     # 🆕 CREATE
│   │   │   │   └── students/page.tsx       # 🆕 CREATE
│   │   │   │
│   │   │   ├── onboarding/                 # ONBOARDING FLOW
│   │   │   │   ├── page.tsx                # ✅ EXISTS
│   │   │   │   ├── load-data/page.tsx      # ✅ EXISTS
│   │   │   │   ├── normalize/page.tsx      # ✅ EXISTS
│   │   │   │   ├── persona-analysis/page.tsx # ✅ EXISTS
│   │   │   │   ├── persona-insights/page.tsx # ✅ EXISTS
│   │   │   │   ├── personal-insights/page.tsx # ✅ EXISTS
│   │   │   │   └── processing/page.tsx     # ✅ EXISTS
│   │   │   │
│   │   │   ├── account/                    # ACCOUNT MANAGEMENT
│   │   │   │   ├── page.tsx                # ✅ EXISTS
│   │   │   │   └── billing/page.tsx        # ✅ EXISTS
│   │   │   │
│   │   │   ├── settings/                   # SETTINGS
│   │   │   │   ├── page.tsx                # ✅ EXISTS
│   │   │   │   ├── browser-memory/page.tsx # ✅ EXISTS
│   │   │   │   ├── integrations/page.tsx   # 🆕 CREATE
│   │   │   │   ├── team/page.tsx           # 🆕 CREATE
│   │   │   │   └── governance/page.tsx     # 🆕 CREATE
│   │   │   │
│   │   │   ├── integrations/page.tsx       # ✅ EXISTS
│   │   │   ├── data-sources/page.tsx       # ✅ EXISTS
│   │   │   │
│   │   │   └── api/                        # API ROUTES
│   │   │       │
│   │   │       ├── ai/chat/route.ts        # ✅ EXISTS
│   │   │       │
│   │   │       ├── billing/                # STRIPE BILLING
│   │   │       │   ├── cancel/route.ts     # ✅ EXISTS
│   │   │       │   ├── change-plan/route.ts # ✅ EXISTS
│   │   │       │   ├── checkout/route.ts   # ✅ EXISTS
│   │   │       │   ├── entitlements/route.ts # ✅ EXISTS
│   │   │       │   ├── invoices/route.ts   # ✅ EXISTS
│   │   │       │   ├── plans/route.ts      # ✅ EXISTS
│   │   │       │   ├── subscribe/route.ts  # ✅ EXISTS
│   │   │       │   ├── subscription/route.ts # ✅ EXISTS
│   │   │       │   └── webhook/[provider]/route.ts # ✅ EXISTS
│   │   │       │
│   │   │       ├── brainstorm/             # IQ HUB
│   │   │       │   ├── analyze/route.ts    # ✅ EXISTS
│   │   │       │   ├── daily-insights/route.ts # ✅ EXISTS
│   │   │       │   └── execute/route.ts    # ✅ EXISTS
│   │   │       │
│   │   │       ├── loader/                 # AI LOADER
│   │   │       │   ├── [source]/route.ts   # ✅ EXISTS
│   │   │       │   ├── analyze-template/route.ts # ✅ EXISTS
│   │   │       │   ├── creamy-preview/route.ts # ✅ EXISTS
│   │   │       │   ├── generate-schema/route.ts # ✅ EXISTS
│   │   │       │   ├── input-source/route.ts # ✅ EXISTS
│   │   │       │   ├── render/route.ts     # ✅ EXISTS
│   │   │       │   ├── stage1/route.ts     # ✅ EXISTS
│   │   │       │   ├── stage2/route.ts     # ✅ EXISTS
│   │   │       │   ├── sync/route.ts       # ✅ EXISTS
│   │   │       │   ├── upload/route.ts     # 🆕 CREATE
│   │   │       │   └── status/[jobId]/route.ts # 🆕 CREATE
│   │   │       │
│   │   │       ├── normalize/              # 🆕 NORMALIZATION API
│   │   │       │   ├── route.ts            # 🆕 CREATE
│   │   │       │   ├── preview/route.ts    # 🆕 CREATE
│   │   │       │   └── batch/route.ts      # 🆕 CREATE
│   │   │       │
│   │   │       ├── spine/                  # 🆕 SPINE CRUD API
│   │   │       │   ├── accounts/route.ts   # 🆕 CREATE
│   │   │       │   ├── contacts/route.ts   # 🆕 CREATE
│   │   │       │   ├── deals/route.ts      # 🆕 CREATE
│   │   │       │   ├── tasks/route.ts      # 🆕 CREATE
│   │   │       │   ├── notes/route.ts      # 🆕 CREATE
│   │   │       │   ├── conversations/route.ts # 🆕 CREATE
│   │   │       │   ├── events/route.ts     # 🆕 CREATE
│   │   │       │   ├── plans/route.ts      # 🆕 CREATE
│   │   │       │   └── search/route.ts     # 🆕 CREATE
│   │   │       │
│   │   │       ├── connectors/             # 🆕 OAUTH CONNECTORS
│   │   │       │   ├── oauth/
│   │   │       │   │   ├── start/route.ts  # 🆕 CREATE
│   │   │       │   │   └── callback/route.ts # 🆕 CREATE
│   │   │       │   ├── [tool]/route.ts     # 🆕 CREATE
│   │   │       │   ├── status/route.ts     # 🆕 CREATE
│   │   │       │   └── disconnect/route.ts # 🆕 CREATE
│   │   │       │
│   │   │       ├── brain-agent/            # 🆕 BRAIN AGENT API
│   │   │       │   ├── suggestions/route.ts # 🆕 CREATE
│   │   │       │   ├── execute/route.ts    # 🆕 CREATE
│   │   │       │   ├── rules/route.ts      # 🆕 CREATE
│   │   │       │   └── dismiss/route.ts    # 🆕 CREATE
│   │   │       │
│   │   │       ├── memory/                 # 🆕 MEMORY API
│   │   │       │   ├── search/route.ts     # 🆕 CREATE
│   │   │       │   ├── context/route.ts    # 🆕 CREATE
│   │   │       │   └── store/route.ts      # 🆕 CREATE
│   │   │       │
│   │   │       ├── webhooks/               # EXTERNAL WEBHOOKS
│   │   │       │   ├── [provider]/route.ts # ✅ EXISTS
│   │   │       │   ├── asana/route.ts      # ✅ EXISTS
│   │   │       │   ├── discord/route.ts    # ✅ EXISTS
│   │   │       │   ├── hubspot/route.ts    # ✅ EXISTS
│   │   │       │   ├── slack/route.ts      # ✅ EXISTS
│   │   │       │   ├── stripe/route.ts     # 🆕 CREATE
│   │   │       │   ├── google/route.ts     # 🆕 CREATE
│   │   │       │   ├── notion/route.ts     # 🆕 CREATE
│   │   │       │   └── github/route.ts     # 🆕 CREATE
│   │   │       │
│   │   │       ├── cron/                   # SCHEDULED JOBS
│   │   │       │   ├── daily-insights/route.ts # ✅ EXISTS
│   │   │       │   ├── hourly-insights/route.ts # ✅ EXISTS
│   │   │       │   ├── integrity-check/route.ts # ✅ EXISTS
│   │   │       │   ├── outbox/route.ts     # ✅ EXISTS
│   │   │       │   ├── sync-scheduler/route.ts # ✅ EXISTS
│   │   │       │   ├── brain-agent-patterns/route.ts # 🆕 CREATE
│   │   │       │   └── cycle-executor/route.ts # 🆕 CREATE
│   │   │       │
│   │   │       ├── cs/health-score/route.ts # ✅ EXISTS
│   │   │       ├── metrics/kpis/route.ts   # ✅ EXISTS
│   │   │       ├── goals/progress/route.ts # ✅ EXISTS
│   │   │       │
│   │   │       ├── health/route.ts         # ✅ EXISTS
│   │   │       ├── ping/route.ts           # ✅ EXISTS
│   │   │       ├── liveness/route.ts       # ✅ EXISTS
│   │   │       └── readiness/route.ts      # ✅ EXISTS
│   │   │
│   │   ├── components/                     # COMPONENTS
│   │   │   │
│   │   │   ├── views/                      # PAGE VIEWS
│   │   │   │   ├── today-view.tsx          # 🔄 MERGE from integrate-wise-2
│   │   │   │   ├── cockpit-view.tsx        # 🔄 MERGE from integrate-wise-2
│   │   │   │   ├── governance-view.tsx     # 🔄 MERGE from integrate-wise-2
│   │   │   │   ├── architecture-view.tsx   # 🔄 MERGE from integrate-wise-2
│   │   │   │   ├── data-flow-view.tsx      # 🔄 MERGE from integrate-wise-2
│   │   │   │   ├── release-control-view.tsx # 🔄 MERGE from integrate-wise-2
│   │   │   │   ├── admin-view.tsx          # 🔄 MERGE from integrate-wise-2
│   │   │   │   ├── iq-hub-view.tsx         # 🔄 MERGE from integrate-wise-2
│   │   │   │   ├── brainstorming-view.tsx  # 🔄 MERGE from integrate-wise-2
│   │   │   │   ├── strategic-hub-view.tsx  # 🔄 MERGE from integrate-wise-2
│   │   │   │   ├── home-view.tsx           # 🔄 MERGE from integrate-wise-2
│   │   │   │   ├── leads-view.tsx          # 🔄 MERGE from integrate-wise-2
│   │   │   │   ├── cs-accounts-view.tsx    # 🔄 MERGE from integrate-wise-2
│   │   │   │   ├── cs-contacts-view.tsx    # 🔄 MERGE from integrate-wise-2
│   │   │   │   ├── cs-meetings-view.tsx    # 🔄 MERGE from integrate-wise-2
│   │   │   │   ├── cs-account-detail-view.tsx # 🔄 MERGE from integrate-wise-2
│   │   │   │   ├── practitioner-domain-view.tsx # 🆕 CREATE
│   │   │   │   ├── brain-agent-suggestions.tsx # 🆕 CREATE
│   │   │   │   └── memory-context-panel.tsx # 🆕 CREATE
│   │   │   │
│   │   │   ├── ui/                         # BASE UI (SHADCN)
│   │   │   │   └── [57+ components]        # ✅ EXISTS
│   │   │   │
│   │   │   ├── layouts/                    # LAYOUTS
│   │   │   │   ├── page-layout.tsx         # 🔄 MERGE from integrate-wise-2
│   │   │   │   ├── standard-view.tsx       # 🔄 MERGE from integrate-wise-2
│   │   │   │   └── workspace-container.tsx # 🔄 MERGE from integrate-wise-2
│   │   │   │
│   │   │   ├── sidebars/                   # NAVIGATION
│   │   │   │   ├── enhanced-header.tsx     # 🔄 MERGE from integrate-wise-2
│   │   │   │   ├── enhanced-sidebar.tsx    # 🔄 MERGE from integrate-wise-2
│   │   │   │   └── enhanced-user-menu.tsx  # 🔄 MERGE from integrate-wise-2
│   │   │   │
│   │   │   ├── hubs/                       # HUB COMPONENTS
│   │   │   │   └── enterprise-app-shell.tsx # 🔄 MERGE from integrate-wise-2
│   │   │   │
│   │   │   ├── onboarding/                 # ONBOARDING
│   │   │   │   ├── persona-analysis-view.tsx # 🔄 MERGE
│   │   │   │   ├── persona-insights-view.tsx # 🔄 MERGE
│   │   │   │   ├── ai-loader-processing-view.tsx # ✅ EXISTS
│   │   │   │   └── load-data-view.tsx      # 🔄 MERGE
│   │   │   │
│   │   │   ├── rbac/                       # RBAC COMPONENTS
│   │   │   │   ├── permission-guard.tsx    # 🔄 MERGE from integrate-wise-2
│   │   │   │   └── role-badge.tsx          # 🆕 CREATE
│   │   │   │
│   │   │   ├── department/                 # DEPARTMENT
│   │   │   │   └── department-switcher.tsx # 🔄 MERGE from integrate-wise-2
│   │   │   │
│   │   │   ├── spine/                      # 🆕 SPINE COMPONENTS
│   │   │   │   ├── account-card.tsx        # 🆕 CREATE
│   │   │   │   ├── contact-card.tsx        # 🆕 CREATE
│   │   │   │   ├── deal-card.tsx           # 🆕 CREATE
│   │   │   │   ├── task-card.tsx           # 🆕 CREATE
│   │   │   │   ├── entity-detail.tsx       # 🆕 CREATE
│   │   │   │   └── entity-list.tsx         # 🆕 CREATE
│   │   │   │
│   │   │   ├── brain-agent/                # 🆕 BRAIN AGENT UI
│   │   │   │   ├── suggestion-card.tsx     # 🆕 CREATE
│   │   │   │   ├── suggestion-list.tsx     # 🆕 CREATE
│   │   │   │   ├── action-button.tsx       # 🆕 CREATE
│   │   │   │   └── rule-editor.tsx         # 🆕 CREATE
│   │   │   │
│   │   │   ├── connectors/                 # 🆕 CONNECTOR UI
│   │   │   │   ├── connector-card.tsx      # 🆕 CREATE
│   │   │   │   ├── connector-list.tsx      # 🆕 CREATE
│   │   │   │   ├── oauth-button.tsx        # 🆕 CREATE
│   │   │   │   └── sync-status.tsx         # 🆕 CREATE
│   │   │   │
│   │   │   ├── loader/                     # LOADER COMPONENTS
│   │   │   │   ├── file-upload-zone.tsx    # 🆕 CREATE
│   │   │   │   ├── processing-status.tsx   # 🆕 CREATE
│   │   │   │   ├── preview-panel.tsx       # 🆕 CREATE
│   │   │   │   └── entity-preview.tsx      # 🆕 CREATE
│   │   │   │
│   │   │   ├── memory/                     # 🆕 MEMORY UI
│   │   │   │   ├── context-panel.tsx       # 🆕 CREATE
│   │   │   │   ├── recent-entities.tsx     # 🆕 CREATE
│   │   │   │   └── search-results.tsx      # 🆕 CREATE
│   │   │   │
│   │   │   ├── brand/                      # ✅ EXISTS
│   │   │   ├── dialogs/                    # ✅ EXISTS
│   │   │   ├── integrations/               # ✅ EXISTS
│   │   │   ├── media/                      # ✅ EXISTS
│   │   │   ├── paywall/                    # ✅ EXISTS
│   │   │   └── widgets/                    # ✅ EXISTS
│   │   │
│   │   ├── lib/                            # LIBRARIES
│   │   │   │
│   │   │   ├── supabase/                   # DATABASE
│   │   │   │   ├── client.ts               # ✅ EXISTS
│   │   │   │   └── server.ts               # ✅ EXISTS
│   │   │   │
│   │   │   ├── ai-loader/                  # AI LOADER
│   │   │   │   ├── stage1-creamy.ts        # ✅ EXISTS
│   │   │   │   ├── stage2-full.ts          # 🔄 COMPLETE IMPLEMENTATION
│   │   │   │   ├── identity-mapper.ts      # ✅ EXISTS
│   │   │   │   ├── governance-engine.ts    # ✅ EXISTS
│   │   │   │   ├── parsers/                # 🆕 FILE PARSERS
│   │   │   │   │   ├── index.ts            # 🆕 CREATE
│   │   │   │   │   ├── pdf-parser.ts       # 🆕 CREATE
│   │   │   │   │   ├── docx-parser.ts      # 🆕 CREATE
│   │   │   │   │   ├── xlsx-parser.ts      # 🆕 CREATE
│   │   │   │   │   ├── csv-parser.ts       # 🆕 CREATE
│   │   │   │   │   ├── json-parser.ts      # 🆕 CREATE
│   │   │   │   │   ├── email-parser.ts     # 🆕 CREATE
│   │   │   │   │   └── zip-extractor.ts    # 🆕 CREATE
│   │   │   │   └── entity-extractor.ts     # 🆕 CREATE
│   │   │   │
│   │   │   ├── spine/                      # 🆕 SPINE LIBRARY
│   │   │   │   ├── index.ts                # 🆕 CREATE
│   │   │   │   ├── types.ts                # 🆕 CREATE
│   │   │   │   ├── queries.ts              # 🆕 CREATE
│   │   │   │   ├── mutations.ts            # 🆕 CREATE
│   │   │   │   └── normalizers/            # 🆕 NORMALIZERS
│   │   │   │       ├── index.ts            # 🆕 CREATE
│   │   │   │       ├── hubspot.ts          # 🆕 CREATE
│   │   │   │       ├── salesforce.ts       # 🆕 CREATE
│   │   │   │       ├── slack.ts            # 🆕 CREATE
│   │   │   │       ├── gmail.ts            # 🆕 CREATE
│   │   │   │       ├── notion.ts           # 🆕 CREATE
│   │   │   │       ├── asana.ts            # 🆕 CREATE
│   │   │   │       ├── stripe.ts           # 🆕 CREATE
│   │   │   │       └── github.ts           # 🆕 CREATE
│   │   │   │
│   │   │   ├── connectors/                 # 🆕 CONNECTOR LIBRARY
│   │   │   │   ├── index.ts                # 🆕 CREATE
│   │   │   │   ├── oauth-registry.ts       # 🆕 CREATE
│   │   │   │   ├── oauth-client.ts         # 🆕 CREATE
│   │   │   │   ├── token-manager.ts        # 🆕 CREATE
│   │   │   │   ├── sync-engine.ts          # 🆕 CREATE
│   │   │   │   └── providers/              # 🆕 PROVIDER CONFIGS
│   │   │   │       ├── hubspot.ts          # 🆕 CREATE
│   │   │   │       ├── google.ts           # 🆕 CREATE
│   │   │   │       ├── slack.ts            # 🆕 CREATE
│   │   │   │       ├── notion.ts           # 🆕 CREATE
│   │   │   │       ├── asana.ts            # 🆕 CREATE
│   │   │   │       ├── stripe.ts           # 🆕 CREATE
│   │   │   │       └── github.ts           # 🆕 CREATE
│   │   │   │
│   │   │   ├── memory/                     # 🆕 MEMORY LIBRARY
│   │   │   │   ├── index.ts                # 🆕 CREATE
│   │   │   │   ├── session-memory.ts       # 🆕 CREATE
│   │   │   │   ├── working-memory.ts       # 🆕 CREATE
│   │   │   │   ├── long-term-memory.ts     # 🆕 CREATE
│   │   │   │   ├── context-builder.ts      # 🆕 CREATE
│   │   │   │   └── embedding-service.ts    # 🆕 CREATE
│   │   │   │
│   │   │   ├── brain-agent/                # 🆕 BRAIN AGENT LIB
│   │   │   │   ├── index.ts                # 🆕 CREATE
│   │   │   │   ├── pattern-analyzer.ts     # 🆕 CREATE
│   │   │   │   ├── suggestion-generator.ts # 🆕 CREATE
│   │   │   │   ├── rule-engine.ts          # 🆕 CREATE
│   │   │   │   ├── action-executor.ts      # 🆕 CREATE
│   │   │   │   └── policy-gate.ts          # 🆕 CREATE
│   │   │   │
│   │   │   ├── cycles/                     # 🆕 CYCLE ENGINE
│   │   │   │   ├── index.ts                # 🆕 CREATE
│   │   │   │   ├── cycle-definitions.ts    # 🆕 CREATE
│   │   │   │   ├── cycle-executor.ts       # 🆕 CREATE
│   │   │   │   └── report-generator.ts     # 🆕 CREATE
│   │   │   │
│   │   │   ├── rbac/                       # RBAC SYSTEM
│   │   │   │   ├── types.ts                # 🔄 MERGE from integrate-wise-2
│   │   │   │   ├── roles.ts                # 🆕 CREATE
│   │   │   │   ├── permissions.ts          # 🆕 CREATE
│   │   │   │   └── guards.ts               # 🆕 CREATE
│   │   │   │
│   │   │   ├── governance/                 # 🆕 GOVERNANCE
│   │   │   │   ├── index.ts                # 🆕 CREATE
│   │   │   │   ├── audit-logger.ts         # 🆕 CREATE
│   │   │   │   ├── policy-engine.ts        # 🆕 CREATE
│   │   │   │   └── hooks.ts                # 🆕 CREATE
│   │   │   │
│   │   │   ├── hooks/                      # CUSTOM HOOKS
│   │   │   │   ├── use-data.ts             # ✅ EXISTS
│   │   │   │   ├── use-cs-data.ts          # 🔄 MERGE
│   │   │   │   ├── use-spine.ts            # 🆕 CREATE
│   │   │   │   ├── use-memory.ts           # 🆕 CREATE
│   │   │   │   ├── use-brain-agent.ts      # 🆕 CREATE
│   │   │   │   └── use-connector.ts        # 🆕 CREATE
│   │   │   │
│   │   │   ├── billing/                    # ✅ EXISTS
│   │   │   ├── auth/                       # ✅ EXISTS
│   │   │   ├── cs/                         # ✅ EXISTS
│   │   │   ├── department/                 # ✅ EXISTS
│   │   │   ├── embeddings/                 # ✅ EXISTS
│   │   │   ├── feature/                    # ✅ EXISTS
│   │   │   ├── goals/                      # ✅ EXISTS
│   │   │   ├── insights/                   # ✅ EXISTS
│   │   │   ├── metrics/                    # ✅ EXISTS
│   │   │   ├── templates/                  # ✅ EXISTS
│   │   │   ├── triage/                     # ✅ EXISTS
│   │   │   │
│   │   │   ├── design-tokens.ts            # 🔄 MERGE from integrate-wise-2
│   │   │   └── utils.ts                    # ✅ EXISTS
│   │   │
│   │   ├── supabase/                       # DATABASE
│   │   │   └── migrations/                 # SQL MIGRATIONS
│   │   │       ├── 001_initial_schema.sql  # ✅ EXISTS
│   │   │       ├── 002_spine_accounts.sql  # 🆕 CREATE
│   │   │       ├── 003_spine_contacts.sql  # 🆕 CREATE
│   │   │       ├── 004_spine_deals.sql     # 🆕 CREATE
│   │   │       ├── 005_spine_tasks.sql     # 🆕 CREATE
│   │   │       ├── 006_spine_notes.sql     # 🆕 CREATE
│   │   │       ├── 007_spine_conversations.sql # 🆕 CREATE
│   │   │       ├── 008_spine_plans.sql     # 🆕 CREATE
│   │   │       ├── 009_identity_maps.sql   # 🆕 CREATE
│   │   │       ├── 010_memory_embeddings.sql # 🆕 CREATE
│   │   │       ├── 011_integrations.sql    # 🆕 CREATE
│   │   │       ├── 012_brain_agent_rules.sql # 🆕 CREATE
│   │   │       ├── 013_brain_agent_suggestions.sql # 🆕 CREATE
│   │   │       ├── 014_brain_agent_executions.sql # 🆕 CREATE
│   │   │       ├── 015_cycle_executions.sql # 🆕 CREATE
│   │   │       ├── 016_audit_logs.sql      # 🆕 CREATE
│   │   │       └── 017_indexes.sql         # 🆕 CREATE
│   │   │
│   │   ├── public/                         # STATIC ASSETS
│   │   │   └── logos/                      # ✅ EXISTS
│   │   │
│   │   ├── styles/                         # GLOBAL STYLES
│   │   │   └── globals.css                 # ✅ EXISTS
│   │   │
│   │   └── e2e/                            # E2E TESTS
│   │       └── [playwright tests]          # ✅ EXISTS
│   │
│   ├── hub-frontend-app/                   # HUB FRONTEND
│   │   └── [existing structure]            # ✅ EXISTS
│   │
│   ├── integratewise-core-engine/          # BACKEND ENGINE
│   │   ├── package.json                    # ✅ EXISTS
│   │   ├── src/
│   │   │   ├── server.ts                   # ✅ EXISTS
│   │   │   └── lib/
│   │   │       ├── ai-router.ts            # ✅ EXISTS
│   │   │       └── database.ts             # ✅ EXISTS
│   │   └── migrations/
│   │       └── 001_create_spine_events.sql # ✅ EXISTS
│   │
│   └── integratewise-webhooks/             # WEBHOOKS SERVICE
│       ├── package.json                    # ✅ EXISTS
│       ├── wrangler.toml                   # ✅ EXISTS
│       └── src/
│           ├── index.ts                    # ✅ EXISTS
│           └── handlers/
│               ├── slack.ts                # ✅ EXISTS
│               ├── discord.ts              # ✅ EXISTS
│               ├── stripe.ts               # ✅ EXISTS
│               ├── hubspot.ts              # ✅ EXISTS
│               ├── asana.ts                # ✅ EXISTS
│               ├── notion.ts               # ✅ EXISTS
│               └── github.ts               # ✅ EXISTS
│
├── packages/                               # SHARED PACKAGES
│   │
│   ├── types/                              # @integratewise/types
│   │   ├── package.json                    # ✅ EXISTS
│   │   └── src/
│   │       ├── index.ts                    # ✅ EXISTS
│   │       ├── common.ts                   # ✅ EXISTS
│   │       ├── spine.ts                    # ✅ EXISTS
│   │       ├── spine_contracts.ts          # ✅ EXISTS
│   │       ├── webhooks.ts                 # ✅ EXISTS
│   │       ├── connectors.ts               # 🆕 CREATE
│   │       ├── brain-agent.ts              # 🆕 CREATE
│   │       ├── memory.ts                   # 🆕 CREATE
│   │       └── rbac.ts                     # 🆕 CREATE
│   │
│   ├── config/                             # @integratewise/config
│   │   └── [existing structure]            # ✅ EXISTS
│   │
│   ├── lib/                                # @integratewise/lib
│   │   └── [existing structure]            # ✅ EXISTS
│   │
│   └── ui/                                 # @integratewise/ui
│       └── [existing structure]            # ✅ EXISTS
│
├── n8n-workflows/                          # 🆕 N8N WORKFLOWS
│   ├── README.md                           # 🆕 CREATE
│   ├── crm/
│   │   ├── hubspot-to-spine.json           # 🆕 CREATE
│   │   ├── salesforce-to-spine.json        # 🆕 CREATE
│   │   ├── pipedrive-to-spine.json         # 🆕 CREATE
│   │   ├── zoho-crm-to-spine.json          # 🆕 CREATE
│   │   ├── close-to-spine.json             # 🆕 CREATE
│   │   ├── copper-to-spine.json            # 🆕 CREATE
│   │   └── freshsales-to-spine.json        # 🆕 CREATE
│   ├── project-management/
│   │   ├── asana-to-spine.json             # 🆕 CREATE
│   │   ├── monday-to-spine.json            # 🆕 CREATE
│   │   ├── jira-to-spine.json              # 🆕 CREATE
│   │   ├── trello-to-spine.json            # 🆕 CREATE
│   │   ├── clickup-to-spine.json           # 🆕 CREATE
│   │   └── linear-to-spine.json            # 🆕 CREATE
│   ├── communication/
│   │   ├── slack-to-spine.json             # 🆕 CREATE
│   │   ├── discord-to-spine.json           # 🆕 CREATE
│   │   ├── teams-to-spine.json             # 🆕 CREATE
│   │   ├── intercom-to-spine.json          # 🆕 CREATE
│   │   └── zendesk-to-spine.json           # 🆕 CREATE
│   ├── email/
│   │   ├── gmail-to-spine.json             # 🆕 CREATE
│   │   ├── outlook-to-spine.json           # 🆕 CREATE
│   │   └── mailchimp-to-spine.json         # 🆕 CREATE
│   ├── documents/
│   │   ├── notion-to-spine.json            # 🆕 CREATE
│   │   ├── google-docs-to-spine.json       # 🆕 CREATE
│   │   ├── confluence-to-spine.json        # 🆕 CREATE
│   │   └── dropbox-to-spine.json           # 🆕 CREATE
│   ├── spreadsheets/
│   │   ├── google-sheets-to-spine.json     # 🆕 CREATE
│   │   └── airtable-to-spine.json          # 🆕 CREATE
│   ├── payments/
│   │   ├── stripe-to-spine.json            # 🆕 CREATE
│   │   ├── quickbooks-to-spine.json        # 🆕 CREATE
│   │   └── xero-to-spine.json              # 🆕 CREATE
│   ├── developer/
│   │   ├── github-to-spine.json            # 🆕 CREATE
│   │   ├── gitlab-to-spine.json            # 🆕 CREATE
│   │   ├── bitbucket-to-spine.json         # 🆕 CREATE
│   │   └── sentry-to-spine.json            # 🆕 CREATE
│   └── analytics/
│       ├── google-analytics-to-spine.json  # 🆕 CREATE
│       ├── mixpanel-to-spine.json          # 🆕 CREATE
│       └── amplitude-to-spine.json         # 🆕 CREATE
│
├── docs/                                   # DOCUMENTATION
│   ├── README.md                           # ✅ EXISTS
│   ├── ARCHITECTURE.md                     # ✅ EXISTS
│   ├── DEPLOYMENT.md                       # ✅ EXISTS
│   ├── SPINE_SCHEMA.md                     # 🆕 CREATE
│   ├── BRAIN_AGENT.md                      # 🆕 CREATE
│   ├── CONNECTORS.md                       # 🆕 CREATE
│   ├── MEMORY_LAYER.md                     # 🆕 CREATE
│   └── RBAC.md                             # 🆕 CREATE
│
├── scripts/                                # BUILD SCRIPTS
│   ├── migrate.sh                          # ✅ EXISTS
│   ├── seed.sh                             # ✅ EXISTS
│   └── deploy.sh                           # ✅ EXISTS
│
└── .github/                                # GITHUB ACTIONS
    └── workflows/
        ├── ci.yml                          # ✅ EXISTS
        ├── deploy.yml                      # ✅ EXISTS
        └── migrate.yml                     # 🆕 CREATE
```

---

## 2. Phase 1: SPINE Schema (Week 1)

### 2.1 Migration Files

#### `002_spine_accounts.sql`
```sql
-- Migration: 002_spine_accounts.sql
-- Description: Create spine_accounts table

CREATE TABLE IF NOT EXISTS spine_accounts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  spine_id VARCHAR(50) UNIQUE NOT NULL,
  workspace_id UUID NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,

  -- Core fields
  name VARCHAR(255) NOT NULL,
  domain VARCHAR(255),
  industry VARCHAR(100),
  size VARCHAR(50),

  -- Relationship
  parent_account_id UUID REFERENCES spine_accounts(id),

  -- Status
  status VARCHAR(50) DEFAULT 'active',
  lifecycle_stage VARCHAR(50),

  -- Financial
  annual_revenue DECIMAL(15, 2),
  currency VARCHAR(3) DEFAULT 'USD',

  -- CS fields
  health_score INT CHECK (health_score >= 0 AND health_score <= 100),
  risk_level VARCHAR(20),
  renewal_date DATE,
  contract_value DECIMAL(15, 2),

  -- Source tracking
  source_tool VARCHAR(50),
  source_tool_id VARCHAR(255),

  -- Metadata
  metadata JSONB DEFAULT '{}',
  tags TEXT[],

  -- Timestamps
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  synced_at TIMESTAMPTZ DEFAULT NOW(),

  -- Constraints
  CONSTRAINT valid_size CHECK (size IN ('startup', 'smb', 'mid-market', 'enterprise')),
  CONSTRAINT valid_status CHECK (status IN ('active', 'churned', 'prospect', 'inactive')),
  CONSTRAINT valid_risk_level CHECK (risk_level IN ('low', 'medium', 'high', 'critical'))
);

-- Indexes
CREATE INDEX idx_spine_accounts_workspace ON spine_accounts(workspace_id);
CREATE INDEX idx_spine_accounts_source ON spine_accounts(source_tool, source_tool_id);
CREATE INDEX idx_spine_accounts_status ON spine_accounts(status);
CREATE INDEX idx_spine_accounts_health ON spine_accounts(health_score);
CREATE INDEX idx_spine_accounts_renewal ON spine_accounts(renewal_date);

-- Trigger for updated_at
CREATE OR REPLACE FUNCTION update_spine_accounts_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER spine_accounts_updated_at
  BEFORE UPDATE ON spine_accounts
  FOR EACH ROW
  EXECUTE FUNCTION update_spine_accounts_updated_at();

-- RLS Policies
ALTER TABLE spine_accounts ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view accounts in their workspace"
  ON spine_accounts FOR SELECT
  USING (workspace_id IN (
    SELECT workspace_id FROM workspace_members WHERE user_id = auth.uid()
  ));

CREATE POLICY "Users can insert accounts in their workspace"
  ON spine_accounts FOR INSERT
  WITH CHECK (workspace_id IN (
    SELECT workspace_id FROM workspace_members WHERE user_id = auth.uid()
  ));

CREATE POLICY "Users can update accounts in their workspace"
  ON spine_accounts FOR UPDATE
  USING (workspace_id IN (
    SELECT workspace_id FROM workspace_members WHERE user_id = auth.uid()
  ));
```

#### `003_spine_contacts.sql`
```sql
-- Migration: 003_spine_contacts.sql
-- Description: Create spine_contacts table

CREATE TABLE IF NOT EXISTS spine_contacts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  spine_id VARCHAR(50) UNIQUE NOT NULL,
  workspace_id UUID NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,

  -- Core fields
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255),
  phone VARCHAR(50),

  -- Role
  title VARCHAR(255),
  department VARCHAR(100),
  seniority VARCHAR(50),

  -- Relationship
  account_id UUID REFERENCES spine_accounts(id) ON DELETE SET NULL,

  -- Status
  status VARCHAR(50) DEFAULT 'active',
  lifecycle_stage VARCHAR(50),

  -- Communication preferences
  preferred_channel VARCHAR(50),
  timezone VARCHAR(50),

  -- Source tracking
  source_tool VARCHAR(50),
  source_tool_id VARCHAR(255),

  -- Metadata
  metadata JSONB DEFAULT '{}',
  tags TEXT[],
  avatar_url TEXT,

  -- Timestamps
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  synced_at TIMESTAMPTZ DEFAULT NOW(),

  -- Constraints
  CONSTRAINT valid_seniority CHECK (seniority IN ('c-level', 'vp', 'director', 'manager', 'individual')),
  CONSTRAINT valid_channel CHECK (preferred_channel IN ('email', 'phone', 'slack', 'sms'))
);

-- Indexes
CREATE INDEX idx_spine_contacts_workspace ON spine_contacts(workspace_id);
CREATE INDEX idx_spine_contacts_account ON spine_contacts(account_id);
CREATE INDEX idx_spine_contacts_email ON spine_contacts(email);
CREATE INDEX idx_spine_contacts_source ON spine_contacts(source_tool, source_tool_id);

-- Trigger for updated_at
CREATE TRIGGER spine_contacts_updated_at
  BEFORE UPDATE ON spine_contacts
  FOR EACH ROW
  EXECUTE FUNCTION update_spine_accounts_updated_at();

-- RLS Policies
ALTER TABLE spine_contacts ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view contacts in their workspace"
  ON spine_contacts FOR SELECT
  USING (workspace_id IN (
    SELECT workspace_id FROM workspace_members WHERE user_id = auth.uid()
  ));

CREATE POLICY "Users can insert contacts in their workspace"
  ON spine_contacts FOR INSERT
  WITH CHECK (workspace_id IN (
    SELECT workspace_id FROM workspace_members WHERE user_id = auth.uid()
  ));

CREATE POLICY "Users can update contacts in their workspace"
  ON spine_contacts FOR UPDATE
  USING (workspace_id IN (
    SELECT workspace_id FROM workspace_members WHERE user_id = auth.uid()
  ));
```

#### `004_spine_deals.sql`
```sql
-- Migration: 004_spine_deals.sql
-- Description: Create spine_deals table

CREATE TABLE IF NOT EXISTS spine_deals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  spine_id VARCHAR(50) UNIQUE NOT NULL,
  workspace_id UUID NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,

  -- Core fields
  title VARCHAR(255) NOT NULL,
  description TEXT,

  -- Relationship
  account_id UUID REFERENCES spine_accounts(id) ON DELETE SET NULL,
  primary_contact_id UUID REFERENCES spine_contacts(id) ON DELETE SET NULL,
  owner_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,

  -- Pipeline
  stage VARCHAR(100) NOT NULL,
  pipeline VARCHAR(100) DEFAULT 'default',
  probability INT CHECK (probability >= 0 AND probability <= 100),

  -- Financial
  amount DECIMAL(15, 2),
  currency VARCHAR(3) DEFAULT 'USD',

  -- Timing
  expected_close_date DATE,
  actual_close_date DATE,
  days_in_stage INT DEFAULT 0,

  -- Source tracking
  source_tool VARCHAR(50),
  source_tool_id VARCHAR(255),

  -- Metadata
  metadata JSONB DEFAULT '{}',
  tags TEXT[],

  -- Timestamps
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  synced_at TIMESTAMPTZ DEFAULT NOW(),
  stage_changed_at TIMESTAMPTZ DEFAULT NOW(),

  -- Constraints
  CONSTRAINT valid_stage CHECK (stage IN ('lead', 'qualified', 'proposal', 'negotiation', 'closed_won', 'closed_lost'))
);

-- Indexes
CREATE INDEX idx_spine_deals_workspace ON spine_deals(workspace_id);
CREATE INDEX idx_spine_deals_account ON spine_deals(account_id);
CREATE INDEX idx_spine_deals_stage ON spine_deals(stage);
CREATE INDEX idx_spine_deals_owner ON spine_deals(owner_id);
CREATE INDEX idx_spine_deals_close_date ON spine_deals(expected_close_date);

-- Trigger for stage change tracking
CREATE OR REPLACE FUNCTION track_deal_stage_change()
RETURNS TRIGGER AS $$
BEGIN
  IF OLD.stage IS DISTINCT FROM NEW.stage THEN
    NEW.stage_changed_at = NOW();
    NEW.days_in_stage = 0;
  END IF;
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER spine_deals_stage_change
  BEFORE UPDATE ON spine_deals
  FOR EACH ROW
  EXECUTE FUNCTION track_deal_stage_change();

-- RLS Policies
ALTER TABLE spine_deals ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view deals in their workspace"
  ON spine_deals FOR SELECT
  USING (workspace_id IN (
    SELECT workspace_id FROM workspace_members WHERE user_id = auth.uid()
  ));
```

#### `005_spine_tasks.sql`
```sql
-- Migration: 005_spine_tasks.sql
-- Description: Create spine_tasks table

CREATE TABLE IF NOT EXISTS spine_tasks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  spine_id VARCHAR(50) UNIQUE NOT NULL,
  workspace_id UUID NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,

  -- Core fields
  title VARCHAR(500) NOT NULL,
  description TEXT,

  -- Status
  status VARCHAR(50) DEFAULT 'open',
  priority VARCHAR(20) DEFAULT 'medium',

  -- Assignment
  assignee_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  assignee_name VARCHAR(255),

  -- Timing
  due_date TIMESTAMPTZ,
  completed_at TIMESTAMPTZ,

  -- Relationship
  account_id UUID REFERENCES spine_accounts(id) ON DELETE SET NULL,
  contact_id UUID REFERENCES spine_contacts(id) ON DELETE SET NULL,
  deal_id UUID REFERENCES spine_deals(id) ON DELETE SET NULL,
  parent_task_id UUID REFERENCES spine_tasks(id) ON DELETE SET NULL,

  -- Categorization
  task_type VARCHAR(50),
  domain VARCHAR(50),

  -- Source tracking
  source_tool VARCHAR(50),
  source_tool_id VARCHAR(255),

  -- Metadata
  metadata JSONB DEFAULT '{}',
  tags TEXT[],

  -- Timestamps
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),

  -- Constraints
  CONSTRAINT valid_status CHECK (status IN ('open', 'in_progress', 'completed', 'cancelled')),
  CONSTRAINT valid_priority CHECK (priority IN ('low', 'medium', 'high', 'critical')),
  CONSTRAINT valid_task_type CHECK (task_type IN ('follow_up', 'meeting', 'call', 'email', 'review', 'general'))
);

-- Indexes
CREATE INDEX idx_spine_tasks_workspace ON spine_tasks(workspace_id);
CREATE INDEX idx_spine_tasks_assignee ON spine_tasks(assignee_id);
CREATE INDEX idx_spine_tasks_due_date ON spine_tasks(due_date);
CREATE INDEX idx_spine_tasks_status ON spine_tasks(status);
CREATE INDEX idx_spine_tasks_priority ON spine_tasks(priority);
CREATE INDEX idx_spine_tasks_account ON spine_tasks(account_id);
CREATE INDEX idx_spine_tasks_deal ON spine_tasks(deal_id);

-- RLS Policies
ALTER TABLE spine_tasks ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view tasks in their workspace"
  ON spine_tasks FOR SELECT
  USING (workspace_id IN (
    SELECT workspace_id FROM workspace_members WHERE user_id = auth.uid()
  ));
```

#### `006_spine_notes.sql`
```sql
-- Migration: 006_spine_notes.sql
-- Description: Create spine_notes table

CREATE TABLE IF NOT EXISTS spine_notes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  spine_id VARCHAR(50) UNIQUE NOT NULL,
  workspace_id UUID NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,

  -- Core fields
  title VARCHAR(500),
  content TEXT NOT NULL,
  content_type VARCHAR(20) DEFAULT 'text',

  -- Author
  author_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  author_name VARCHAR(255),

  -- Relationship
  account_id UUID REFERENCES spine_accounts(id) ON DELETE SET NULL,
  contact_id UUID REFERENCES spine_contacts(id) ON DELETE SET NULL,
  deal_id UUID REFERENCES spine_deals(id) ON DELETE SET NULL,

  -- Categorization
  note_type VARCHAR(50),

  -- Source tracking
  source_tool VARCHAR(50),
  source_tool_id VARCHAR(255),

  -- Metadata
  metadata JSONB DEFAULT '{}',
  tags TEXT[],

  -- Timestamps
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),

  -- Constraints
  CONSTRAINT valid_content_type CHECK (content_type IN ('text', 'markdown', 'html')),
  CONSTRAINT valid_note_type CHECK (note_type IN ('meeting_notes', 'call_notes', 'research', 'general'))
);

-- Indexes
CREATE INDEX idx_spine_notes_workspace ON spine_notes(workspace_id);
CREATE INDEX idx_spine_notes_author ON spine_notes(author_id);
CREATE INDEX idx_spine_notes_account ON spine_notes(account_id);
CREATE INDEX idx_spine_notes_contact ON spine_notes(contact_id);
CREATE INDEX idx_spine_notes_deal ON spine_notes(deal_id);

-- Full-text search index
CREATE INDEX idx_spine_notes_content_search ON spine_notes USING GIN(to_tsvector('english', content));

-- RLS Policies
ALTER TABLE spine_notes ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view notes in their workspace"
  ON spine_notes FOR SELECT
  USING (workspace_id IN (
    SELECT workspace_id FROM workspace_members WHERE user_id = auth.uid()
  ));
```

#### `007_spine_conversations.sql`
```sql
-- Migration: 007_spine_conversations.sql
-- Description: Create spine_conversations table

CREATE TABLE IF NOT EXISTS spine_conversations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  spine_id VARCHAR(50) UNIQUE NOT NULL,
  workspace_id UUID NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,

  -- Core fields
  title VARCHAR(500),
  channel VARCHAR(255),

  -- Participants
  participants JSONB DEFAULT '[]',

  -- Status
  status VARCHAR(50) DEFAULT 'active',
  sentiment VARCHAR(20),
  urgency VARCHAR(20),

  -- Stats
  message_count INT DEFAULT 0,
  last_message_at TIMESTAMPTZ,

  -- Relationship
  account_id UUID REFERENCES spine_accounts(id) ON DELETE SET NULL,
  contact_id UUID REFERENCES spine_contacts(id) ON DELETE SET NULL,
  deal_id UUID REFERENCES spine_deals(id) ON DELETE SET NULL,

  -- Source tracking
  source_tool VARCHAR(50),
  source_tool_id VARCHAR(255),

  -- Metadata
  metadata JSONB DEFAULT '{}',
  key_topics TEXT[],

  -- Timestamps
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),

  -- Constraints
  CONSTRAINT valid_status CHECK (status IN ('active', 'archived', 'resolved')),
  CONSTRAINT valid_sentiment CHECK (sentiment IN ('positive', 'neutral', 'negative')),
  CONSTRAINT valid_urgency CHECK (urgency IN ('low', 'medium', 'high'))
);

-- Indexes
CREATE INDEX idx_spine_conversations_workspace ON spine_conversations(workspace_id);
CREATE INDEX idx_spine_conversations_account ON spine_conversations(account_id);
CREATE INDEX idx_spine_conversations_status ON spine_conversations(status);
CREATE INDEX idx_spine_conversations_urgency ON spine_conversations(urgency);

-- RLS Policies
ALTER TABLE spine_conversations ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view conversations in their workspace"
  ON spine_conversations FOR SELECT
  USING (workspace_id IN (
    SELECT workspace_id FROM workspace_members WHERE user_id = auth.uid()
  ));
```

#### `008_spine_plans.sql`
```sql
-- Migration: 008_spine_plans.sql
-- Description: Create spine_plans table

CREATE TABLE IF NOT EXISTS spine_plans (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  spine_id VARCHAR(50) UNIQUE NOT NULL,
  workspace_id UUID NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,

  -- Core fields
  title VARCHAR(500) NOT NULL,
  description TEXT,

  -- Type
  plan_type VARCHAR(50) NOT NULL,

  -- Hierarchy
  parent_plan_id UUID REFERENCES spine_plans(id) ON DELETE SET NULL,

  -- Status
  status VARCHAR(50) DEFAULT 'draft',
  progress INT DEFAULT 0 CHECK (progress >= 0 AND progress <= 100),

  -- Ownership
  owner_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  team_ids UUID[],

  -- Timing
  start_date DATE,
  end_date DATE,

  -- Goals (for OKRs)
  goals JSONB DEFAULT '[]',

  -- Source tracking
  source_tool VARCHAR(50),
  source_tool_id VARCHAR(255),

  -- Metadata
  metadata JSONB DEFAULT '{}',
  tags TEXT[],

  -- Timestamps
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),

  -- Constraints
  CONSTRAINT valid_plan_type CHECK (plan_type IN ('okr', 'initiative', 'project', 'milestone')),
  CONSTRAINT valid_status CHECK (status IN ('draft', 'active', 'completed', 'archived'))
);

-- Indexes
CREATE INDEX idx_spine_plans_workspace ON spine_plans(workspace_id);
CREATE INDEX idx_spine_plans_owner ON spine_plans(owner_id);
CREATE INDEX idx_spine_plans_type ON spine_plans(plan_type);
CREATE INDEX idx_spine_plans_status ON spine_plans(status);
CREATE INDEX idx_spine_plans_parent ON spine_plans(parent_plan_id);

-- RLS Policies
ALTER TABLE spine_plans ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view plans in their workspace"
  ON spine_plans FOR SELECT
  USING (workspace_id IN (
    SELECT workspace_id FROM workspace_members WHERE user_id = auth.uid()
  ));
```

#### `009_identity_maps.sql`
```sql
-- Migration: 009_identity_maps.sql
-- Description: Create identity_maps table for deduplication

CREATE TABLE IF NOT EXISTS identity_maps (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  identity_map_id VARCHAR(50) UNIQUE NOT NULL,
  workspace_id UUID NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
  extraction_job_id UUID,

  -- Source entity
  source_entity_type VARCHAR(50) NOT NULL,
  source_entity_data JSONB NOT NULL,
  source_signature VARCHAR(64) NOT NULL,

  -- Target SPINE record
  target_spine_type VARCHAR(50) NOT NULL,
  target_spine_id VARCHAR(50) NOT NULL,

  -- Mapping result
  mapping_action VARCHAR(50) NOT NULL,
  confidence FLOAT NOT NULL CHECK (confidence >= 0 AND confidence <= 1),
  match_details JSONB DEFAULT '{}',
  requires_review BOOLEAN DEFAULT FALSE,

  -- Timestamps
  created_at TIMESTAMPTZ DEFAULT NOW(),
  reviewed_at TIMESTAMPTZ,
  reviewed_by UUID REFERENCES auth.users(id),

  -- Constraints
  CONSTRAINT valid_mapping_action CHECK (mapping_action IN (
    'created_new', 'matched_exact', 'matched_fuzzy', 'merged', 'skipped', 'pending_review'
  ))
);

-- Indexes
CREATE INDEX idx_identity_maps_workspace ON identity_maps(workspace_id);
CREATE INDEX idx_identity_maps_signature ON identity_maps(source_signature);
CREATE INDEX idx_identity_maps_target ON identity_maps(target_spine_type, target_spine_id);
CREATE INDEX idx_identity_maps_requires_review ON identity_maps(requires_review) WHERE requires_review = TRUE;

-- RLS Policies
ALTER TABLE identity_maps ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view identity maps in their workspace"
  ON identity_maps FOR SELECT
  USING (workspace_id IN (
    SELECT workspace_id FROM workspace_members WHERE user_id = auth.uid()
  ));
```

#### `010_memory_embeddings.sql`
```sql
-- Migration: 010_memory_embeddings.sql
-- Description: Create memory_embeddings table for vector search

-- Enable pgvector extension
CREATE EXTENSION IF NOT EXISTS vector;

CREATE TABLE IF NOT EXISTS memory_embeddings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id UUID NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
  user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,

  -- Content
  content_type VARCHAR(50) NOT NULL,
  content_id VARCHAR(255),
  content_text TEXT NOT NULL,
  content_summary TEXT,

  -- Vector (1536 dimensions for OpenAI embeddings)
  embedding VECTOR(1536) NOT NULL,

  -- Metadata
  metadata JSONB DEFAULT '{}',
  tags TEXT[],

  -- Timestamps
  created_at TIMESTAMPTZ DEFAULT NOW(),
  accessed_at TIMESTAMPTZ DEFAULT NOW(),
  expires_at TIMESTAMPTZ,

  -- Constraints
  CONSTRAINT unique_content UNIQUE(workspace_id, content_type, content_id),
  CONSTRAINT valid_content_type CHECK (content_type IN ('entity', 'conversation', 'note', 'knowledge', 'insight'))
);

-- Vector similarity search index (IVFFlat)
CREATE INDEX idx_memory_embeddings_vector ON memory_embeddings
  USING ivfflat (embedding vector_cosine_ops)
  WITH (lists = 100);

-- Other indexes
CREATE INDEX idx_memory_embeddings_workspace ON memory_embeddings(workspace_id);
CREATE INDEX idx_memory_embeddings_user ON memory_embeddings(user_id);
CREATE INDEX idx_memory_embeddings_type ON memory_embeddings(content_type);
CREATE INDEX idx_memory_embeddings_expires ON memory_embeddings(expires_at) WHERE expires_at IS NOT NULL;

-- Memory search function
CREATE OR REPLACE FUNCTION search_memory(
  p_workspace_id UUID,
  p_user_id UUID,
  p_query_embedding VECTOR(1536),
  p_limit INT DEFAULT 10,
  p_content_types TEXT[] DEFAULT NULL
)
RETURNS TABLE (
  id UUID,
  content_id VARCHAR,
  content_type VARCHAR,
  content_text TEXT,
  content_summary TEXT,
  similarity FLOAT,
  metadata JSONB
) AS $$
BEGIN
  RETURN QUERY
  SELECT
    me.id,
    me.content_id,
    me.content_type,
    me.content_text,
    me.content_summary,
    1 - (me.embedding <=> p_query_embedding) AS similarity,
    me.metadata
  FROM memory_embeddings me
  WHERE me.workspace_id = p_workspace_id
    AND (me.user_id IS NULL OR me.user_id = p_user_id)
    AND (p_content_types IS NULL OR me.content_type = ANY(p_content_types))
    AND (me.expires_at IS NULL OR me.expires_at > NOW())
  ORDER BY me.embedding <=> p_query_embedding
  LIMIT p_limit;
END;
$$ LANGUAGE plpgsql;

-- RLS Policies
ALTER TABLE memory_embeddings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view embeddings in their workspace"
  ON memory_embeddings FOR SELECT
  USING (
    workspace_id IN (SELECT workspace_id FROM workspace_members WHERE user_id = auth.uid())
    AND (user_id IS NULL OR user_id = auth.uid())
  );
```

#### `011_integrations.sql`
```sql
-- Migration: 011_integrations.sql
-- Description: Create integrations and sync tables

CREATE TABLE IF NOT EXISTS integrations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id UUID NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,

  -- Tool info
  tool VARCHAR(50) NOT NULL,
  tool_account_id VARCHAR(255),
  tool_account_name VARCHAR(255),

  -- Auth
  auth_type VARCHAR(20) NOT NULL,
  access_token_encrypted BYTEA,
  refresh_token_encrypted BYTEA,
  token_expires_at TIMESTAMPTZ,
  scopes TEXT[],

  -- Status
  status VARCHAR(20) DEFAULT 'active',
  last_sync_at TIMESTAMPTZ,
  last_sync_status VARCHAR(20),
  last_error TEXT,
  error_count INT DEFAULT 0,

  -- Sync config
  sync_config JSONB DEFAULT '{}',
  sync_frequency VARCHAR(20) DEFAULT 'realtime',

  -- Metadata
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  created_by UUID REFERENCES auth.users(id),

  -- Constraints
  UNIQUE(workspace_id, tool, tool_account_id),
  CONSTRAINT valid_auth_type CHECK (auth_type IN ('oauth2', 'api_key', 'webhook')),
  CONSTRAINT valid_status CHECK (status IN ('active', 'error', 'disconnected', 'pending')),
  CONSTRAINT valid_sync_frequency CHECK (sync_frequency IN ('realtime', '15min', 'hourly', 'daily'))
);

CREATE TABLE IF NOT EXISTS integration_syncs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  integration_id UUID NOT NULL REFERENCES integrations(id) ON DELETE CASCADE,

  -- Sync details
  sync_type VARCHAR(20) NOT NULL,
  started_at TIMESTAMPTZ DEFAULT NOW(),
  completed_at TIMESTAMPTZ,
  status VARCHAR(20) DEFAULT 'running',

  -- Stats
  records_fetched INT DEFAULT 0,
  records_created INT DEFAULT 0,
  records_updated INT DEFAULT 0,
  records_skipped INT DEFAULT 0,
  errors JSONB DEFAULT '[]',

  -- Cursor for pagination
  cursor JSONB,

  created_at TIMESTAMPTZ DEFAULT NOW(),

  -- Constraints
  CONSTRAINT valid_sync_type CHECK (sync_type IN ('full', 'incremental', 'webhook')),
  CONSTRAINT valid_status CHECK (status IN ('running', 'success', 'failed', 'cancelled'))
);

-- Indexes
CREATE INDEX idx_integrations_workspace ON integrations(workspace_id);
CREATE INDEX idx_integrations_tool ON integrations(tool);
CREATE INDEX idx_integrations_status ON integrations(status);
CREATE INDEX idx_integration_syncs_integration ON integration_syncs(integration_id);
CREATE INDEX idx_integration_syncs_status ON integration_syncs(status);

-- RLS Policies
ALTER TABLE integrations ENABLE ROW LEVEL SECURITY;
ALTER TABLE integration_syncs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view integrations in their workspace"
  ON integrations FOR SELECT
  USING (workspace_id IN (
    SELECT workspace_id FROM workspace_members WHERE user_id = auth.uid()
  ));

CREATE POLICY "Admins can manage integrations"
  ON integrations FOR ALL
  USING (workspace_id IN (
    SELECT workspace_id FROM workspace_members
    WHERE user_id = auth.uid() AND role IN ('owner', 'admin')
  ));
```

#### `012_brain_agent_rules.sql`
```sql
-- Migration: 012_brain_agent_rules.sql
-- Description: Create brain_agent_rules table

CREATE TABLE IF NOT EXISTS brain_agent_rules (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id UUID NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,

  name VARCHAR(255) NOT NULL,
  description TEXT,

  -- Trigger
  trigger_event_type VARCHAR(100) NOT NULL,
  trigger_conditions JSONB DEFAULT '{}',

  -- Action
  action_type VARCHAR(50) NOT NULL,
  action_config JSONB NOT NULL,

  -- Constraints
  requires_approval BOOLEAN DEFAULT FALSE,
  max_confidence_threshold FLOAT DEFAULT 0.95,
  impact_level VARCHAR(20) DEFAULT 'low',

  -- Permissions
  allowed_roles TEXT[] DEFAULT ARRAY['owner', 'admin'],

  -- Status
  is_active BOOLEAN DEFAULT TRUE,
  execution_count INT DEFAULT 0,
  last_executed_at TIMESTAMPTZ,

  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  created_by UUID REFERENCES auth.users(id),

  -- Constraints
  CONSTRAINT valid_impact_level CHECK (impact_level IN ('low', 'medium', 'high')),
  CONSTRAINT valid_action_type CHECK (action_type IN (
    'create_task', 'send_notification', 'update_record', 'trigger_workflow',
    'send_email', 'create_note', 'escalate'
  ))
);

-- Indexes
CREATE INDEX idx_brain_agent_rules_workspace ON brain_agent_rules(workspace_id);
CREATE INDEX idx_brain_agent_rules_trigger ON brain_agent_rules(trigger_event_type);
CREATE INDEX idx_brain_agent_rules_active ON brain_agent_rules(is_active) WHERE is_active = TRUE;

-- RLS Policies
ALTER TABLE brain_agent_rules ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view rules in their workspace"
  ON brain_agent_rules FOR SELECT
  USING (workspace_id IN (
    SELECT workspace_id FROM workspace_members WHERE user_id = auth.uid()
  ));

CREATE POLICY "Admins can manage rules"
  ON brain_agent_rules FOR ALL
  USING (workspace_id IN (
    SELECT workspace_id FROM workspace_members
    WHERE user_id = auth.uid() AND role IN ('owner', 'admin')
  ));
```

#### `013_brain_agent_suggestions.sql`
```sql
-- Migration: 013_brain_agent_suggestions.sql
-- Description: Create brain_agent_suggestions table

CREATE TABLE IF NOT EXISTS brain_agent_suggestions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id UUID NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,

  -- Suggestion
  suggestion_type VARCHAR(50) NOT NULL,
  title VARCHAR(255) NOT NULL,
  detail TEXT NOT NULL,

  -- Actions
  actions JSONB NOT NULL,

  -- Context
  related_entities JSONB DEFAULT '[]',
  pattern_detected VARCHAR(100),

  -- Scoring
  confidence FLOAT NOT NULL CHECK (confidence >= 0 AND confidence <= 1),
  priority VARCHAR(20) DEFAULT 'medium',

  -- Status
  status VARCHAR(20) DEFAULT 'pending',
  actioned_at TIMESTAMPTZ,
  actioned_action VARCHAR(100),

  -- Expiration
  expires_at TIMESTAMPTZ NOT NULL,

  created_at TIMESTAMPTZ DEFAULT NOW(),

  -- Constraints
  CONSTRAINT valid_suggestion_type CHECK (suggestion_type IN ('opportunity', 'risk', 'action', 'insight')),
  CONSTRAINT valid_priority CHECK (priority IN ('low', 'medium', 'high', 'critical')),
  CONSTRAINT valid_status CHECK (status IN ('pending', 'accepted', 'dismissed', 'expired'))
);

-- Indexes
CREATE INDEX idx_brain_agent_suggestions_workspace ON brain_agent_suggestions(workspace_id);
CREATE INDEX idx_brain_agent_suggestions_user ON brain_agent_suggestions(user_id);
CREATE INDEX idx_brain_agent_suggestions_status ON brain_agent_suggestions(status);
CREATE INDEX idx_brain_agent_suggestions_expires ON brain_agent_suggestions(expires_at);
CREATE INDEX idx_brain_agent_suggestions_priority ON brain_agent_suggestions(priority);

-- RLS Policies
ALTER TABLE brain_agent_suggestions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their suggestions"
  ON brain_agent_suggestions FOR SELECT
  USING (user_id = auth.uid());

CREATE POLICY "Users can update their suggestions"
  ON brain_agent_suggestions FOR UPDATE
  USING (user_id = auth.uid());
```

#### `014_brain_agent_executions.sql`
```sql
-- Migration: 014_brain_agent_executions.sql
-- Description: Create brain_agent_executions table

CREATE TABLE IF NOT EXISTS brain_agent_executions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id UUID NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,

  -- Source
  rule_id UUID REFERENCES brain_agent_rules(id) ON DELETE SET NULL,
  suggestion_id UUID REFERENCES brain_agent_suggestions(id) ON DELETE SET NULL,

  -- Trigger
  trigger_event_id UUID,
  trigger_type VARCHAR(20) NOT NULL,

  -- Execution
  action_type VARCHAR(50) NOT NULL,
  action_config JSONB NOT NULL,

  -- Result
  status VARCHAR(20) NOT NULL,
  result JSONB,
  error_message TEXT,

  -- Audit
  executed_by UUID REFERENCES auth.users(id),
  executed_at TIMESTAMPTZ DEFAULT NOW(),

  -- Constraints
  CONSTRAINT valid_trigger_type CHECK (trigger_type IN ('autonomous', 'proactive', 'manual')),
  CONSTRAINT valid_status CHECK (status IN ('success', 'failed', 'skipped', 'pending_approval'))
);

-- Indexes
CREATE INDEX idx_brain_agent_executions_workspace ON brain_agent_executions(workspace_id);
CREATE INDEX idx_brain_agent_executions_rule ON brain_agent_executions(rule_id);
CREATE INDEX idx_brain_agent_executions_suggestion ON brain_agent_executions(suggestion_id);
CREATE INDEX idx_brain_agent_executions_status ON brain_agent_executions(status);
CREATE INDEX idx_brain_agent_executions_executed_at ON brain_agent_executions(executed_at);

-- RLS Policies
ALTER TABLE brain_agent_executions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view executions in their workspace"
  ON brain_agent_executions FOR SELECT
  USING (workspace_id IN (
    SELECT workspace_id FROM workspace_members WHERE user_id = auth.uid()
  ));
```

#### `015_cycle_executions.sql`
```sql
-- Migration: 015_cycle_executions.sql
-- Description: Create cycle_executions table

CREATE TABLE IF NOT EXISTS cycle_executions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id UUID NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,

  -- Cycle info
  cycle_id VARCHAR(100) NOT NULL,
  cycle_name VARCHAR(255) NOT NULL,
  frequency VARCHAR(20) NOT NULL,
  target_hat VARCHAR(50),

  -- Execution
  started_at TIMESTAMPTZ DEFAULT NOW(),
  completed_at TIMESTAMPTZ,
  status VARCHAR(20) DEFAULT 'running',

  -- Results
  actions_executed INT DEFAULT 0,
  actions_succeeded INT DEFAULT 0,
  actions_failed INT DEFAULT 0,
  results JSONB DEFAULT '[]',
  errors JSONB DEFAULT '[]',

  -- Notifications sent
  notifications_sent INT DEFAULT 0,
  reports_generated INT DEFAULT 0,

  created_at TIMESTAMPTZ DEFAULT NOW(),

  -- Constraints
  CONSTRAINT valid_frequency CHECK (frequency IN ('daily', 'weekly', 'monthly', 'quarterly', 'annual')),
  CONSTRAINT valid_status CHECK (status IN ('running', 'success', 'partial', 'failed'))
);

-- Indexes
CREATE INDEX idx_cycle_executions_workspace ON cycle_executions(workspace_id);
CREATE INDEX idx_cycle_executions_cycle ON cycle_executions(cycle_id);
CREATE INDEX idx_cycle_executions_status ON cycle_executions(status);
CREATE INDEX idx_cycle_executions_started ON cycle_executions(started_at);

-- RLS Policies
ALTER TABLE cycle_executions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view cycle executions in their workspace"
  ON cycle_executions FOR SELECT
  USING (workspace_id IN (
    SELECT workspace_id FROM workspace_members WHERE user_id = auth.uid()
  ));
```

#### `016_audit_logs.sql`
```sql
-- Migration: 016_audit_logs.sql
-- Description: Create audit_logs table

CREATE TABLE IF NOT EXISTS audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id UUID NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,

  -- Actor
  user_id UUID REFERENCES auth.users(id),
  user_email VARCHAR(255),
  user_role VARCHAR(50),

  -- Action
  action VARCHAR(100) NOT NULL,
  action_category VARCHAR(50) NOT NULL,

  -- Target
  target_type VARCHAR(50),
  target_id VARCHAR(255),
  target_name VARCHAR(255),

  -- Details
  details JSONB DEFAULT '{}',
  changes JSONB DEFAULT '{}',

  -- Context
  ip_address INET,
  user_agent TEXT,
  session_id VARCHAR(255),

  -- Result
  status VARCHAR(20) DEFAULT 'success',
  error_message TEXT,

  -- Timestamp
  created_at TIMESTAMPTZ DEFAULT NOW(),

  -- Constraints
  CONSTRAINT valid_action_category CHECK (action_category IN (
    'auth', 'spine', 'integration', 'brain_agent', 'settings', 'billing', 'export'
  )),
  CONSTRAINT valid_status CHECK (status IN ('success', 'failed', 'denied'))
);

-- Indexes
CREATE INDEX idx_audit_logs_workspace ON audit_logs(workspace_id);
CREATE INDEX idx_audit_logs_user ON audit_logs(user_id);
CREATE INDEX idx_audit_logs_action ON audit_logs(action);
CREATE INDEX idx_audit_logs_category ON audit_logs(action_category);
CREATE INDEX idx_audit_logs_target ON audit_logs(target_type, target_id);
CREATE INDEX idx_audit_logs_created ON audit_logs(created_at);

-- Partition by month for performance (optional)
-- CREATE TABLE audit_logs_y2026m01 PARTITION OF audit_logs
--   FOR VALUES FROM ('2026-01-01') TO ('2026-02-01');

-- RLS Policies
ALTER TABLE audit_logs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can view audit logs"
  ON audit_logs FOR SELECT
  USING (workspace_id IN (
    SELECT workspace_id FROM workspace_members
    WHERE user_id = auth.uid() AND role IN ('owner', 'admin')
  ));
```

### 2.2 Phase 1 Actions

| Step | Action | File/Command | Status |
|------|--------|--------------|--------|
| 1.1 | Run migration 002 | `supabase db push` | 🔲 |
| 1.2 | Run migration 003 | `supabase db push` | 🔲 |
| 1.3 | Run migration 004 | `supabase db push` | 🔲 |
| 1.4 | Run migration 005 | `supabase db push` | 🔲 |
| 1.5 | Run migration 006 | `supabase db push` | 🔲 |
| 1.6 | Run migration 007 | `supabase db push` | 🔲 |
| 1.7 | Run migration 008 | `supabase db push` | 🔲 |
| 1.8 | Run migration 009 | `supabase db push` | 🔲 |
| 1.9 | Run migration 010 | `supabase db push` | 🔲 |
| 1.10 | Run migration 011 | `supabase db push` | 🔲 |
| 1.11 | Run migration 012 | `supabase db push` | 🔲 |
| 1.12 | Run migration 013 | `supabase db push` | 🔲 |
| 1.13 | Run migration 014 | `supabase db push` | 🔲 |
| 1.14 | Run migration 015 | `supabase db push` | 🔲 |
| 1.15 | Run migration 016 | `supabase db push` | 🔲 |
| 1.16 | Create SPINE types | `packages/types/src/spine.ts` | 🔲 |
| 1.17 | Create SPINE queries | `lib/spine/queries.ts` | 🔲 |
| 1.18 | Create SPINE mutations | `lib/spine/mutations.ts` | 🔲 |
| 1.19 | Create SPINE API routes | `app/api/spine/*` | 🔲 |
| 1.20 | Test all SPINE operations | E2E tests | 🔲 |

---

## Summary Statistics

| Category | Existing | New | Total |
|----------|----------|-----|-------|
| **Page Routes** | 72 | 23 | 95 |
| **API Routes** | 34 | 28 | 62 |
| **Components** | 145 | 55 | 200 |
| **Lib Modules** | 28 | 32 | 60 |
| **SQL Migrations** | 1 | 16 | 17 |
| **n8n Workflows** | 0 | 37 | 37 |
| **Types Files** | 5 | 4 | 9 |

---

## Implementation Timeline

| Phase | Duration | Key Deliverables |
|-------|----------|------------------|
| **Phase 1** | Week 1 | SPINE Schema (17 migrations) |
| **Phase 2** | Weeks 2-3 | Stage 2 Loader (8 parsers, entity extractor) |
| **Phase 3** | Weeks 4-5 | Memory Layer (3 tiers, context builder) |
| **Phase 4** | Weeks 6-7 | OAuth Connectors (7 providers) |
| **Phase 5** | Weeks 8-9 | n8n Workflows (10 core + 27 additional) |
| **Phase 6** | Weeks 10-11 | Brain Agent (rules, suggestions, execution) |
| **Phase 7** | Weeks 12-15 | Domain Views (13 practitioner views) |
| **Phase 8** | Week 16 | Loop/Repeat Cycle Engine |

**Total: 16 weeks**

---

*Generated: 2026-01-20*
*This document serves as the complete implementation roadmap for IntegrateWise v11.0*
