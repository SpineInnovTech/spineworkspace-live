# 05 — Role and Department Workbenches

**Status:** Canonical configuration model; individual views require verification

## Composition model

Role and department Workbenches are configurations of the one Workbench, not
separate products. The canonical configurations live in
`packages/workbench-config/`.

The current matrix defines twelve roles across departmental modules for 132
projected views. Every `RoleConfig` declares:

- operational modules;
- connected systems;
- AI capabilities;
- operational features;
- MCP capabilities;
- Spine projection;
- shared platform modules.

## Composition inputs

The Projection Engine uses authorised context including:

- user and active tenant;
- membership, role, and department;
- current objective or entity;
- permission and governance state;
- canonical entities and relationships;
- relevant signals and memory;
- documents and evidence;
- operational connector and capability state;
- freshness and partial-evidence markers.

## Boundaries

- Role configuration selects and orders capabilities; it does not create truth.
- Department overlays may add fields and views but cannot weaken the Base Spine.
- Industry and tenant expansions are additive and versioned.
- The browser cannot substitute a role or tenant supplied in request content.
- Twin behavior remains governed by the same Silence and Authority Laws in every
  role.

## View acceptance checklist

Each projected view must identify:

1. User job and exit condition.
2. Primary Spine entities and relationships.
3. Projection source and version.
4. Required connector and schema bindings.
5. Available read and write capabilities.
6. Approval and evidence requirements.
7. Empty, stale, degraded, and recovery behavior.
8. Owner, tests, release state, and consumer.

## Source anchors

- `docs/architecture/WORKBENCH_MATRIX.md`
- `docs/architecture/WORKBENCH_ROLE_CAPABILITY_MAP.md`
- `packages/workbench-config/src/roles.ts`

