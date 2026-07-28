# 18 — GTM, Marketplace, Packaging, and Monetization

**Status:** Canonical publication gates; channel availability and review timing are Unverified

## Public product boundary

The product name is **IntegrateWise**. Continuity Bridge and Spine Network are
technical or distribution boundaries, not competing product names.

## Distribution lanes

1. **IntegrateWise product:** Workbench and internal Integration Manager.
2. **Public semantic MCP:** the exact nineteen-tool OAuth-protected server.
3. **AI-host packages:** host-specific packaging of the same public contract.
4. **Direct provider apps:** only where deeper provider installation, webhooks,
   sync, or permissions require them.
5. **Developer assets:** SDKs, ADK, connector and capability kits, schemas,
   examples, and documentation.

## Connector publication

Do not publish sixty-five independent marketplace products. Classify each
connector as:

| Class | Treatment |
| --- | --- |
| Catalog definition | Visible only with accurate state |
| Direct strategic connector | IntegrateWise marketplace |
| Provider marketplace app | Publish only for required deeper access |
| Internal / Customer Zero MCP | Register internally; never public |
| Host-delegated capability | Register only after explicit host proof |

## Initial publication targets

- IntegrateWise product website and documentation;
- public MCP package or remote server metadata;
- selected AI-host private/certification packages;
- GitHub App if repository installation and webhooks are required;
- initial Customer Zero connector listings;
- small public SDK/ADK package set;
- status, support, security, privacy, and terms pages.

Third-party review completion is not part of the July 30 core product availability
promise.

## Publication states

`draft → package_ready → staging → customer_zero_verified → submission_ready → submitted → published`

Terminal lifecycle states are `deprecated` and `withdrawn`.

## Claims and monetization

Pricing, entitlements, connector tiers, usage limits, support, and marketplace
plans must be tied to verified capabilities and operational costs. Do not charge
for catalog cards or imply write/sync support before certification.

## Required asset pack

Name, logos, descriptions, categories, screenshots, demo, starter prompts, tool
and scope descriptions, privacy summary, support, docs, status, terms, reviewer
instructions, test tenant, safe sample data, negative cases, and release notes.

