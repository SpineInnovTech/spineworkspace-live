<!-- DOCUMENT CLASS: DEVELOPMENT | SOURCE: 43_PLUGIN_MARKETPLACE.md -->

# SpineWorkspace — Plugin Marketplace

## Purpose

The Plugin Marketplace is the catalog and distribution surface for installable extensions that add capabilities to SpineWorkspace or the IntegrateWise Platform.

## Plugin types

```text
UI Extension
Workbench Extension
Twin Skill
Agent
Workflow
Capability
Connector
Communication Adapter
Knowledge Extension
Developer Extension
```

## Plugin manifest

```text
Plugin ID
Publisher
Version
Capabilities
Required Permissions
Required Integrations
Host Requirements
Data Access
Write Effects
Dependencies
Security Metadata
Pricing
Lifecycle
```

## Lifecycle

```text
Discovered
→ Reviewed
→ Approved
→ Listed
→ Installed
→ Configured
→ Authorized
→ Active
→ Updated / Disabled / Deprecated
```

## Trust model

```text
Publisher
→ Package Integrity
→ Marketplace Review
→ Tenant Installation
→ Policy Evaluation
→ User/Admin Authorization
→ Runtime
```

Marketplace listing does not imply permission to mutate business state.

## Contextual marketplace

```text
User
+ Role
+ Domain
+ Work
+ Host
→ Relevant Plugins
```

## Canonical rule

> **Plugins extend capability; they do not redefine canonical organizational truth.**
