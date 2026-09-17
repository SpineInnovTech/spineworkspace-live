variable "project_name" {
  type = string
}

variable "environment" {
  type = string
}

variable "secret_names" {
  type = set(string)
  default = [
    "database-url",
    "gateway-api-key",
    "nango-secret",
    "openai-api-key",
    "anthropic-api-key",
    "cloudflare-api-token",
    "jwt-secret",
    "encryption-key",
  ]
}
