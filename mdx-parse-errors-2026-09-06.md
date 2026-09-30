# MDX Parse Errors — Build Output Log

Date: 2026-09-06

## Summary

1136 pages built successfully, but **~90 MDX files failed to parse**. The build still deployed successfully.

## Error Categories

### 1. Unexpected character before name (digit-starting tags)

Files where MDX content contains what the parser interprets as JSX tags starting with digits.

**Affected files:**

- architecture/ARCHITECTURE_VISUALIZATION_COMPLETE.mdx
- architecture/CAPABILITY_FABRIC_IMPLEMENTATION.mdx
- architecture/GOVERNANCE_AND_CONTINUITY.mdx
- architecture/GOVERNANCE_CONSTITUTION.mdx
- architecture/MCP_ADK_SPINE_CACHE_ARCHITECTURE.mdx
- architecture/PHASE3_TWIN_ORCHESTRATOR_READY.mdx
- architecture/PLANE_LAYER_CROSS_REFERENCE.mdx
- architecture/PLATFORM_COMPLETION_SUMMARY.mdx
- architecture/SINGLE_END_TO_END_MAP.mdx
- architecture/SPINE_SCHEMA_VALIDATION.mdx
- architecture/TWIN_BROWSER_EXECUTION.mdx
- architecture/WORKBENCH_IMPLEMENTATION_GUIDE.mdx
- architecture/final-e2e-system.mdx
- architecture/spineworkspace-architecture-v2.0.mdx
- architecture/locked-v1.0.1.mdx
- architecture/locked-v1.mdx
- architecture/one-full-prompt.mdx
- architecture/v2-capability-layer.mdx
- architecture/v2-ecosystem.mdx
- business/04-icp-qualification.mdx
- business/17-differentiation.mdx
- business/34-system-lifecycle.mdx
- business/54-landing-pages.mdx
- business/CF_QUICK_REFERENCE.mdx
- business/DEPLOYMENT_COMPLETE.mdx
- business/EXCAVATION_COMPLETE.mdx
- business/FIGMA_DESIGN_CONTEXT.mdx
- business/FRONTEND_LAYER_MAP.mdx
- business/HONEST_ASSESSMENT.mdx
- business/L05_PHASE2_COMPLETE.mdx
- business/MULTI_AGENT_ORCHESTRATION.mdx
- business/PHASE3_TWIN_ORCHESTRATOR_READY.mdx
- business/SINGLE_END_TO_END_MAP.mdx
- business/TWIN_BROWSER_EXECUTION.mdx
- business/locked-v1.0.1.mdx
- business/locked-v1.mdx
- business/one-full-prompt.mdx
- business/v2-ecosystem.mdx
- connectors/MCP_ADK_SPINE_CACHE_ARCHITECTURE.mdx
- connectors/PIPELINE_AUTH_TO_MEMORY.mdx
- developers/20-product-marketing-guide.mdx
- developers/CAPABILITY_FABRIC_IMPLEMENTATION.mdx
- developers/FIGMA_DESIGN_CONTEXT.mdx
- developers/GTM_SUMMARY_IMPLEMENTATION.mdx
- documentation/ARCHITECTURE_VISUALIZATION_COMPLETE.mdx
- documentation/AUDIT_REPORT.mdx
- documentation/CF_OPTIMIZATION_SUMMARY.mdx
- documentation/COMPLETE_SYSTEM_DELIVERY.mdx
- documentation/DEEP_CODE_ANALYSIS_COMPLETE_SYSTEM_FLOW.mdx
- documentation/DEPLOYMENT_COMPLETE.mdx
- documentation/DEPLOYMENT_SUMMARY.mdx
- documentation/EXCAVATION_COMPLETE.mdx
- documentation/FINAL_E2E_SYSTEM.mdx
- documentation/GTM_SUMMARY_IMPLEMENTATION.mdx
- documentation/L05_PHASE2_COMPLETE.mdx
- documentation/PLATFORM_COMPLETION_SUMMARY.mdx
- documentation/README_MULTIAGENT.mdx
- documentation/REPOSITORY_SUMMARY.mdx
- documentation/final-e2e-system.mdx
- internal/architecture/FINAL_E2E_SYSTEM.mdx
- internal/architecture/SYSTEM_ARCHITECTURE.mdx
- internal/business/DEEP_CODE_ANALYSIS_COMPLETE_SYSTEM_FLOW.mdx
- internal/development/WORKBENCH_IMPLEMENTATION_GUIDE.mdx
- operations/DEPLOYMENT_CLOUDFLARE.mdx
- operations/DEPLOYMENT_COMPLETE.mdx
- operations/DEPLOYMENT_READY.mdx
- operations/DEPLOYMENT_SUMMARY.mdx
- operations/L05_PHASE2_COMPLETE.mdx
- operations/PHASE3_TWIN_ORCHESTRATOR_READY.mdx
- operations/deployment.mdx
- platform/34-system-lifecycle.mdx
- platform/AGENT_LEE_INTEGRATION.mdx
- platform/INTEGRATION_PLAN.mdx
- strategy/business-strategy/06-market-analysis.mdx
- strategy/business-strategy/20-product-marketing-guide.mdx
- strategy/business-strategy/31-packaging-strategy.mdx
- strategy/business-strategy/55-seo-strategy.mdx
- strategy/business-strategy/74-sales-metrics.mdx
- strategy/business-strategy/CUSTOMER_ZERO_LAUNCH.mdx
- strategy/business-strategy/GTM_SUMMARY_IMPLEMENTATION.mdx
- strategy/business-strategy/INTEGRATION_PLAN.mdx
- strategy/business-strategy/PLANE_LAYER_CROSS_REFERENCE.mdx
- strategy/product-strategy/PLATFORM_COMPLETION_SUMMARY.mdx
- strategy/product-strategy/ui-spec-human-first.mdx
- strategy/product-strategy/ui-spec.mdx

### 2. Could not parse expression with acorn

Files with invalid JSX/JS expressions that acorn cannot parse.

**Affected files:**

- architecture/ONE_AUTH_WORKBENCH_PLATFORM_REFERENCE_ARCHITECTURE.mdx
- architecture/spineworkspace-data-flow-kt.mdx
- business/11-workflow-engine.mdx
- business/PARALLEL_CONTINUITY_ORCHESTRATION.mdx
- business/spineworkspace-data-flow-kt.mdx
- business/session-ses_185a.mdx
- connectors/ONE_AUTH_WORKBENCH_PLATFORM_REFERENCE_ARCHITECTURE.mdx
- developers/19-api-contracts.mdx
- documentation/SPINEWORKSPACE_TECHNICAL_DOCS.mdx
- documentation/doctrine-and-sales-narrative.mdx
- internal/architecture/SPINEWORKSPACE_TECHNICAL_DOCS.mdx
- operations/02-operational-spine-canonical-highest-priority.mdx
- platform/02-operational-spine-canonical-highest-priority.mdx
- platform/03-workspace-runtime.mdx
- platform/05-capability-fabric.mdx
- platform/09-governance-engine.mdx
- platform/11-workflow-engine.mdx
- platform/19-api-contracts.mdx
- platform/28-identity-platform.mdx
- platform/29-billing-platform.mdx
- platform/doctrine-and-sales-narrative.mdx
- strategy/business-strategy/doctrine-and-sales-narrative.mdx

### 3. Unexpected end of file / unclosed tags

Files with unclosed JSX tags or expressions.

**Affected files:**

- architecture/CUSTOMER_ZERO_CONSTITUTION.mdx
- business/session-ses_1716.mdx
- platform/08-connector-framework.mdx
- quickstart.mdx
- strategy/business-strategy/CUSTOMER_ZERO_CONSTITUTION.mdx

### 4. Expected closing tag for `<br>`

Files using `<br>` in markdown tables without self-closing.

**Affected files:**

- architecture/FEATURE_MAP.mdx
- business/FEATURE_MAP.mdx

### 5. Unexpected character `=` before name

Files with `=` in what the parser expects to be a tag name.

**Affected files:**

- business/10-signal-engine.mdx
- platform/10-signal-engine.mdx

### 6. Frontmatter parse error

- index.mdx — multiline key may not be an implicit key

## Build Status

Despite the errors:

- Build deployed successfully
- 1136 pages built
- Search indexing queued
- Navigation updated
- LaTeX detected in documentation
- llms-full.txt update queued

## Root Cause Analysis

Most errors fall into these categories:

1. **Digit-starting content after `<`**: MDX content contains `<` followed by digits (e.g., `<1`, `<2`, `<5`) which the parser interprets as JSX tags. These are likely ASCII art, numbered lists, or comparison operators in code blocks that aren't properly escaped.

2. **Invalid JSX expressions**: Content contains `{` or `}` in contexts where MDX expects valid JavaScript expressions (e.g., `{some text}` instead of `{"some text"}`).

3. **Unclosed tags**: `<br>` used without self-closing (`<br/>`) or unclosed custom component tags.

4. **Frontmatter issues**: YAML frontmatter with unquoted special characters.

## Fix Strategy

1. Escape `<` characters in prose content (use `&lt;` or wrap in code blocks)
2. Escape `{` and `}` in prose content (use `&#123;` and `&#125;`)
3. Self-close `<br>` tags as `<br/>`
4. Fix frontmatter YAML formatting
5. Move ASCII art and numbered diagrams into fenced code blocks
