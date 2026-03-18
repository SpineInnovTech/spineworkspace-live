# Architecture docs

All architecture-related documentation is grouped here.

**Entry point:** [SYSTEM_ARCHITECTURE_INDEX.md](SYSTEM_ARCHITECTURE_INDEX.md) — index of System Architecture, Adaptive Spine, Core Product Loop, Workspace Layer, Cognitive Layer, Data Flow, Spine ERD, Agent System, Connector Architecture, Governance.

**Technical reference (terminology, code paths, doc index):** [../TECHNICAL_DOCUMENT.md](../TECHNICAL_DOCUMENT.md).

**Main docs:**

- [ARCHITECTURE.md](ARCHITECTURE.md) — one-pager, layers, engine loop
- [INITIAL_HYDRATION_AND_ENTITY360_BOUNDARY.md](INITIAL_HYDRATION_AND_ENTITY360_BOUNDARY.md) — canonical rule for initial connector hydration vs later Entity 360 linking
- [PRODUCTION_SERVICE_RUNTIME_MAP.md](PRODUCTION_SERVICE_RUNTIME_MAP.md) — production ingress/runtime truth map (Gateway targets vs component/background services)
- [SPINE_AS_FOUNDATION_ARCHITECTURE.md](SPINE_AS_FOUNDATION_ARCHITECTURE.md) — canonical Spine, 12×11, wiring
- [SPINE_END_TO_END_FLOW_DIAGRAM.md](SPINE_END_TO_END_FLOW_DIAGRAM.md) — cognitive loop, flows A/B/C, governance
- [HARDENING_AND_WIRING.md](HARDENING_AND_WIRING.md) — request path, Flow A/B/C, Schema Router
- [CONNECTOR_CATALOG_PLAN.md](CONNECTOR_CATALOG_PLAN.md) — **single source** for connector catalog (50 connectors, schema selector, Schema Router).
- [SEQUENCE_AND_DATA_FLOW_DIAGRAM.md](SEQUENCE_AND_DATA_FLOW_DIAGRAM.md) — **single source** for sequence + data flow (Mermaid); no duplicate .mmd in docs.
- [WIRING_ROADMAP.md](WIRING_ROADMAP.md) — connector wiring (instances + path), then: Phase 1 (5 depts), Flow B Knowledge queue, Initial Sync post-onboarding, 5→12 departments, full wiring

See [../README.md](../README.md) for the full docs index.
