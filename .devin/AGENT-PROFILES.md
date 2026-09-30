# Devin Agent Profiles

The `agents/` directory contains custom Devin subagent profiles tailored for the SpineWorkspace project. Each profile is designed to leverage specific MCP servers and tools connected to your Devin environment. Profiles live in `agents/` (this file lives outside it deliberately — every `.md` file inside `agents/` is loaded as a subagent profile).

## Available Profiles

### 1. `cloudflare-specialist`

- **Purpose**: Cloudflare Workers, edge computing, and Cloudflare infrastructure
- **Best for**: Worker deployment, edge optimization, Cloudflare service configuration
- **Key MCPs**: cloudflare-api, cloudflare-workers, cloudflare-bindings, cloudflare-observability

### 2. `integration-architect`

- **Purpose**: Third-party integrations, APIs, and data synchronization
- **Best for**: Connector development, OAuth flows, API integrations, data mapping
- **Key MCPs**: openapi-spineworkspace, pipedrive-openapi, github, figma, notion

### 3. `spine-developer`

- **Purpose**: SpineWorkspace Spine architecture, schemas, and canonical data models
- **Best for**: Schema design, migrations, account anchoring, entity relationships
- **Key Files**: packages/spine-schema/, sql-migrations/, Universal Envelope

### 4. `ai-ml-engineer`

- **Purpose**: AI/ML models, LLM integration, and intelligent automation
- **Best for**: AI workflows, model configuration, twin orchestration, prompt engineering
- **Key MCPs**: hugging-face, openaiDeveloperDocs, perplexity-ask, zai-mcp-server, omniroute

### 5. `devops-engineer`

- **Purpose**: Infrastructure, deployment, CI/CD, and operational excellence
- **Best for**: Deployment pipelines, infrastructure as code, monitoring, secrets management
- **Key MCPs**: vercel, netlify, terraform, github, cloudflare-builds

### 6. `documentation-writer`

- **Purpose**: Technical documentation, knowledge management, and content creation
- **Best for**: API docs, architecture documentation, runbooks, knowledge base maintenance
- **Key MCPs**: mintlify, deepwiki, context7, notion, google-drive

### 7. `data-analyst`

- **Purpose**: Data analysis, business intelligence, and KPI management
- **Best for**: Metrics analysis, signal detection, data modeling, business intelligence
- **Key Concepts**: 71 KPIs, 13 KPI families, progressive data maturation

## Usage

### Automatic Selection

The agent will automatically choose the appropriate profile based on the task context and required capabilities.

### Explicit Request

You can request a specific profile by name:

```
"Review this Cloudflare Worker using the cloudflare-specialist subagent"
"Design a new connector using the integration-architect subagent"
"Analyze these KPIs using the data-analyst subagent"
```

### In Skills

You can specify an agent profile in skill definitions:

```yaml
---
name: deploy-worker
description: Deploy a Cloudflare Worker
agent: cloudflare-specialist
---
Deploy the Cloudflare Worker with proper bindings and configuration.
```

## Profile Structure

Each profile follows this format:

```markdown
---
name: profile-name
description: Brief description of the profile's purpose
model: sonnet # Optional: override default model
allowed-tools: # Optional: restrict available tools
  - read
  - grep
  - glob
  - exec
  - web_search
  - webfetch
---

System prompt that defines the subagent's role, responsibilities, and expertise...
```

## Customization

You can modify these profiles or create new ones by:

1. **Adding new profiles**: Create `.md` files in this directory
2. **Modifying existing profiles**: Edit the YAML frontmatter and system prompts
3. **Adjusting tool access**: Modify the `allowed-tools` list
4. **Changing models**: Update the `model` field (e.g., "sonnet", "haiku", "opus")

## Best Practices

1. **Match profiles to tasks**: Use the most specialized profile for each task
2. **Leverage MCP servers**: Profiles are designed to work with your connected MCP tools
3. **Follow SpineWorkspace canon**: Profiles respect the project's architecture and principles
4. **Iterate and improve**: Update profiles based on usage patterns and feedback

## Related Configuration

- **Global profiles**: `~/.config/devin/agents/` (applies to all projects)
- **MCP servers**: `~/.config/devin/mcp_config.json`
- **Project config**: `.devin/config.json`
- **Memory**: `.devin/memory/`

These profiles are designed to work seamlessly with your extensive MCP server configuration and the SpineWorkspace platform architecture.
