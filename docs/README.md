# IntegrateWise OS Documentation

This folder contains both active product documentation and historical consolidation records.
To avoid confusion, use this precedence order when documents overlap:

1. Code in this repo
2. `CLAUDE.md` and `AGENTS.md`
3. Current architecture and runtime docs listed below
4. Historical audit, excavation, and work-log docs only as background

## Start Here

- [GETTING_STARTED.md](GETTING_STARTED.md): install, run, build, and deploy basics
- [REPO_STRUCTURE.md](REPO_STRUCTURE.md): where code belongs in the monorepo
- [TECHNICAL_DOCUMENT.md](TECHNICAL_DOCUMENT.md): terminology, architecture summary, and key code paths
- [API_ROUTES.md](API_ROUTES.md): Gateway route map derived from live code
- [INFRASTRUCTURE_MAP.md](INFRASTRUCTURE_MAP.md): current production stack and ownership
- [architecture/SYSTEM_ARCHITECTURE_INDEX.md](architecture/SYSTEM_ARCHITECTURE_INDEX.md): entry point for architecture docs

## Current Product Architecture

- [architecture/ARCHITECTURE.md](architecture/ARCHITECTURE.md): architecture one-pager
- [architecture/PRODUCTION_SERVICE_RUNTIME_MAP.md](architecture/PRODUCTION_SERVICE_RUNTIME_MAP.md): Gateway, bound Workers, internal services, and external dependencies
- [architecture/INITIAL_HYDRATION_AND_ENTITY360_BOUNDARY.md](architecture/INITIAL_HYDRATION_AND_ENTITY360_BOUNDARY.md): hydration boundary and Entity 360 rules
- [architecture/SPINE_AS_FOUNDATION_ARCHITECTURE.md](architecture/SPINE_AS_FOUNDATION_ARCHITECTURE.md): Spine as SSOT and system boundary
- [architecture/SEQUENCE_AND_DATA_FLOW_DIAGRAM.md](architecture/SEQUENCE_AND_DATA_FLOW_DIAGRAM.md): request and data flow sequencing
- [architecture/SPINE_END_TO_END_FLOW_DIAGRAM.md](architecture/SPINE_END_TO_END_FLOW_DIAGRAM.md): Flow A / B / C and cognitive loop reference
- [architecture/PRODUCT_ARCHITECTURE_FROM_CODE.md](architecture/PRODUCT_ARCHITECTURE_FROM_CODE.md): product architecture grounded in the current repo
- [architecture/CUSTOMER_SUPPORT_AND_FEEDBACK_ARCHITECTURE.md](architecture/CUSTOMER_SUPPORT_AND_FEEDBACK_ARCHITECTURE.md): current support, enquiries, feedback, and Zendesk-backed intake model

## Current Product And Operations Docs

- [WEBHOOKS_AND_SLACK_APP.md](WEBHOOKS_AND_SLACK_APP.md): live webhook entry points, Slack app flow, and signature verification
- [BEST_PRACTICES_MASTER_CHECKLIST.md](BEST_PRACTICES_MASTER_CHECKLIST.md): platform engineering checklist for queues, DLQ, observability, billing, and governance
- [BEST_PRACTICES_IMPLEMENTATION.md](BEST_PRACTICES_IMPLEMENTATION.md): deeper guardrails and implementation detail
- [runbooks/README.md](runbooks/README.md): incident, rollback, OAuth, sync/DLQ, and recovery procedures
- [playbooks/README.md](playbooks/README.md): release, connector rollout, and tenant onboarding procedures
- [KNOWLEDGE_UI_IMPLEMENTATION.md](KNOWLEDGE_UI_IMPLEMENTATION.md): live Knowledge UI scope and package ownership
- [INTEGRATEWISE_OS_IMPLEMENTATION.md](INTEGRATEWISE_OS_IMPLEMENTATION.md): what is implemented in the live product
- [LEGACY_REPO_RETIREMENT.md](LEGACY_REPO_RETIREMENT.md): canonical ownership and retirement matrix for legacy repos
- [SINGLE_REPO_CONSOLIDATION.md](SINGLE_REPO_CONSOLIDATION.md): single-repo policy and migration rules
- [SERVICES_APPS_AND_GROUNDING_CHECK.md](SERVICES_APPS_AND_GROUNDING_CHECK.md): live apps, services, grounding files, and Python Intelligence placement

## Ops Portal

- [DEV_PORTAL_AND_GLOWING_PANCAKE.md](DEV_PORTAL_AND_GLOWING_PANCAKE.md): transition record for the former Glowing Pancake portal
- [../apps/dev-portal/README.md](../apps/dev-portal/README.md): current `apps/dev-portal` usage
- [../apps/dev-portal/ARCHITECTURE_SUMMARY.md](../apps/dev-portal/ARCHITECTURE_SUMMARY.md): current ops-portal architecture summary
- [../apps/dev-portal/MCP_WIRING.md](../apps/dev-portal/MCP_WIRING.md): current MCP and Python wiring guide

## Historical Consolidation And Archive Docs

These docs are useful background, but they are not the architecture contract for current engineering work:

- [CONSOLIDATED_IMPLEMENTATION_REFERENCE.md](CONSOLIDATED_IMPLEMENTATION_REFERENCE.md): historical implementation and verification log
- [RELATED_REPOS_AUDIT_AND_EXCAVATION.md](RELATED_REPOS_AUDIT_AND_EXCAVATION.md): legacy repo audit
- [TREASURE_EXCAVATION_MICRO.md](TREASURE_EXCAVATION_MICRO.md): extracted assets and ideas from legacy repos
- [EXPLORATION_EXCAVATION_AUDIT_GAPS.md](EXPLORATION_EXCAVATION_AUDIT_GAPS.md): what the legacy audits may have missed
- [CODE_STANDARDS_COMPARISON_REPOS.md](CODE_STANDARDS_COMPARISON_REPOS.md): historical standards comparison
- [archive/legacy-workspace/README.md](archive/legacy-workspace/README.md): archived workspace material from retired repos
- [New Folder With Items/README.md](New%20Folder%20With%20Items/README.md): archived work logs and intermediate notes

## Repo Root References

- `CLAUDE.md`: repo navigation, codebase structure, auth headers, and active guidance
- `AGENTS.md`: agent rules, workflow, runtime commands, and coding constraints

Keep docs in sync with code. If a current doc and an archive doc disagree, treat the archive doc as background and update the current doc or code-based source instead.
