# MCP Universal Routing
## Implementation Plan

## Phase 1 — D1 Schemas + Core Primitives

- [ ] 1. Create D1 migration for agent_registry table
- [ ] 2. Create D1 migration for agent_communication_log table
- [ ] 3. Create D1 migration for connector_catalog table
- [ ] 4. Implement agent registry helpers (register, lookup, query by capability)
- [ ] 5. Implement Spine Cache agent context helpers (put, get, list)
- [ ] 6. Implement communication log helpers (send, inbox, markProcessed)

## Phase 2 — MCP Connector Tools

- [ ] 7. Implement connector.list MCP tool
- [ ] 8. Implement connector.read MCP tool (Spine-first, Connector on miss)
- [ ] 9. Implement connector.write MCP tool (creates HandoffPackage proposal)
- [ ] 10. Register new tools in MCP server tool catalog

## Phase 3 — Agent Communication Tools

- [ ] 11. Implement agent.register MCP tool
- [ ] 12. Implement agent.send MCP tool
- [ ] 13. Implement agent.inbox MCP tool
- [ ] 14. Add agent health-check (mark offline on missed heartbeats)

## Phase 4 — Connector Providers

- [ ] 15. Configure Coda as Nango provider (OAuth, entity mappings)
- [ ] 16. Configure Mintlify as provider (API key, entity mappings)
- [ ] 17. Add normalization rules for Coda entities (page→document, table→dataset)
- [ ] 18. Add normalization rules for Mintlify entities (page→document)

## Phase 5 — Integration Tests

- [ ] 19. Test: agent.register + agent.send + agent.inbox round-trip
- [ ] 20. Test: connector.read cache-hit vs connector-fetch
- [ ] 21. Test: connector.write creates HandoffPackage (governance enforcement)
- [ ] 22. Test: cross-agent communication (Notion Agent → Cloudflare Agent)
