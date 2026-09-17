variable "project_name" {
  type = string
}

variable "environment" {
  type = string
}

variable "repositories" {
  type = set(string)
  default = [
    "web",
    "marketing",
    "platform",
    "platform-console",
    "auth",
    "activation",
    "connector",
    "one-access-console",
    "portfolio",
    "docs",
    "gateway",
    "spine",
    "hermes",
    "govern",
    "twin-orchestrator",
    "intelligence",
    "pipeline",
    "connector-service",
    "mcp-connector",
    "mcp-pool",
    "knowledge",
    "continuity",
    "loader",
    "normalizer",
    "projection",
    "capability",
    "context",
    "task-management",
    "signals",
    "iw-agent-runtime",
    "workflow",
    "connector-sync",
    "telemetry",
    "tenants",
    "billing",
    "store",
    "schema-ai",
    "agent-registry",
  ]
}

variable "image_retention_count" {
  type    = number
  default = 30
}
