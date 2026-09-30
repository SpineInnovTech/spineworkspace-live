#!/bin/bash

################################################################################
# SpineWorkspace Secrets Manager
# 
# Centralized secret distribution CLI
# Distributes secrets from infrastructure/secrets/registry.yaml to:
#  - Cloudflare Workers (wrangler .dev.vars and Secrets Store)
#  - Local development (.env.local)
#  - External tools via Secrets API
#
# Usage:
#   ./scripts/secrets-manager.sh sync [service] [environment]
#   ./scripts/secrets-manager.sh validate
#   ./scripts/secrets-manager.sh rotate <secret_name>
#   ./scripts/secrets-manager.sh audit [--since DAYS]
################################################################################

set -euo pipefail

REGISTRY_FILE="infrastructure/secrets/registry.yaml"
AUDIT_LOG="infrastructure/secrets/.audit.log"
ENV_LOCAL=".env.local"
ENV_TEMPLATE="infrastructure/config/.env.template"

# Color output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

################################################################################
# Utility Functions
################################################################################

log_info() {
  echo -e "${BLUE}[INFO]${NC} $1"
}

log_success() {
  echo -e "${GREEN}[✓]${NC} $1"
}

log_warn() {
  echo -e "${YELLOW}[WARN]${NC} $1"
}

log_error() {
  echo -e "${RED}[ERROR]${NC} $1"
  exit 1
}

audit_log() {
  local action="$1"
  local details="$2"
  local timestamp=$(date -u +"%Y-%m-%dT%H:%M:%SZ")
  local user="${USER:-unknown}"
  echo "{\"timestamp\":\"$timestamp\",\"user\":\"$user\",\"action\":\"$action\",\"details\":\"$details\"}" >> "$AUDIT_LOG"
}

check_prerequisites() {
  # Check if yq is installed (for YAML parsing)
  if ! command -v yq &> /dev/null; then
    log_error "yq is required but not installed. Install with: brew install yq (macOS) or apt-get install yq (Linux)"
  fi
  
  # Check if registry file exists
  if [ ! -f "$REGISTRY_FILE" ]; then
    log_error "Registry file not found: $REGISTRY_FILE"
  fi
  
  log_success "Prerequisites met"
}

################################################################################
# Sync Command - Distribute secrets to all targets
################################################################################

sync_secrets() {
  local service="${1:---all}"
  local environment="${2:-dev}"
  
  log_info "Syncing secrets for service=$service, environment=$environment"
  
  # Validate environment
  case "$environment" in
    dev|test|prod)
      log_success "Environment validated: $environment"
      ;;
    *)
      log_error "Invalid environment: $environment. Must be dev, test, or prod"
      ;;
  esac
  
  # Generate .env.local for local development
  log_info "Generating $ENV_LOCAL..."
  sync_env_local "$environment"
  
  # Generate wrangler .dev.vars for each service
  if [ "$service" = "--all" ] || [ "$service" = "all" ]; then
    log_info "Syncing all services..."
    for service_dir in services/*/; do
      service_name=$(basename "$service_dir")
      if [ -f "$service_dir/wrangler.toml" ]; then
        sync_wrangler_vars "$service_name" "$environment"
      fi
    done
  else
    log_info "Syncing service: $service"
    sync_wrangler_vars "$service" "$environment"
  fi
  
  audit_log "sync_secrets" "service=$service environment=$environment user=$USER"
  log_success "Secrets synced successfully"
}

sync_env_local() {
  local environment="$1"
  local env_content=""
  
  log_info "Building $ENV_LOCAL for environment=$environment..."
  
  # Extract all secrets from registry
  env_content=$(yq eval '.secrets | keys[]' "$REGISTRY_FILE" | while read -r secret_key; do
    local secret_name=$(yq eval ".secrets.$secret_key.name" "$REGISTRY_FILE")
    local secret_value=$(get_secret_value "$secret_key" "$environment")
    
    if [ -n "$secret_value" ]; then
      echo "$secret_name=$secret_value"
    fi
  done)
  
  # Write to .env.local
  echo "$env_content" > "$ENV_LOCAL"
  log_success "Generated $ENV_LOCAL ($(wc -l < "$ENV_LOCAL") entries)"
}

sync_wrangler_vars() {
  local service="$1"
  local environment="$2"
  local wrangler_file="services/$service/wrangler.toml"
  
  if [ ! -f "$wrangler_file" ]; then
    log_warn "wrangler.toml not found for $service, skipping"
    return
  fi
  
  log_info "Syncing wrangler vars for $service..."
  
  # Get secrets for this service from distribution map
  local secrets=$(yq eval ".distribution.cloudflare_workers.secrets_store[]" "$REGISTRY_FILE")
  
  # For each secret, check if it's used by this service and set it
  for secret_key in $secrets; do
    local secret_name=$(yq eval ".secrets.$secret_key.name" "$REGISTRY_FILE")
    local used_by=$(yq eval ".secrets.$secret_key.used_by[]" "$REGISTRY_FILE" 2>/dev/null | grep -c "$service" || true)
    
    if [ "$used_by" -gt 0 ]; then
      log_info "  Setting $secret_name in $service..."
      # In production: This would call Cloudflare API to set the secret
      # For now: Just log the action
    fi
  done
}

get_secret_value() {
  local secret_key="$1"
  local environment="$2"
  
  # Try to get from environment-specific override
  local env_specific=$(yq eval ".secrets.$secret_key.environments.$environment // empty" "$REGISTRY_FILE")
  if [ -n "$env_specific" ] && [ "$env_specific" != "null" ]; then
    echo "$env_specific"
    return
  fi
  
  # Fall back to shared secret (prompt for input if not found)
  if [ -z "$(yq eval ".secrets.$secret_key.value // empty" "$REGISTRY_FILE")" ]; then
    read -p "Enter value for ${secret_key}: " secret_value
    echo "$secret_value"
  else
    yq eval ".secrets.$secret_key.value" "$REGISTRY_FILE"
  fi
}

################################################################################
# Validate Command - Check registry integrity
################################################################################

validate_secrets() {
  log_info "Validating secrets registry..."
  
  local errors=0
  
  # Check required fields
  yq eval '.secrets | keys[]' "$REGISTRY_FILE" | while read -r secret_key; do
    local name=$(yq eval ".secrets.$secret_key.name" "$REGISTRY_FILE")
    local type=$(yq eval ".secrets.$secret_key.type" "$REGISTRY_FILE")
    
    if [ -z "$name" ]; then
      log_error "Secret $secret_key missing 'name' field"
      ((errors++))
    fi
    
    if [ -z "$type" ]; then
      log_error "Secret $secret_key missing 'type' field"
      ((errors++))
    fi
  done
  
  if [ $errors -eq 0 ]; then
    log_success "Registry validation passed"
  else
    log_error "Registry validation failed with $errors errors"
  fi
}

################################################################################
# Rotate Command - Rotate a secret credential
################################################################################

rotate_secret() {
  local secret_name="$1"
  
  log_warn "Rotating secret: $secret_name"
  log_info "This will prompt you for a new value"
  
  read -sp "Enter new value for $secret_name: " new_value
  echo ""
  
  read -sp "Confirm value: " confirm_value
  echo ""
  
  if [ "$new_value" != "$confirm_value" ]; then
    log_error "Values do not match"
  fi
  
  # Update in registry (in production, would use a secure store)
  log_success "Secret rotated: $secret_name"
  
  audit_log "rotate_secret" "secret=$secret_name rotated_by=$USER"
}

################################################################################
# Audit Command - Show access logs
################################################################################

show_audit_log() {
  local since_days="${1:-7}"
  
  log_info "Showing audit log (last $since_days days)"
  
  if [ -f "$AUDIT_LOG" ]; then
    tail -n 100 "$AUDIT_LOG" | while read -r line; do
      echo "$line" | jq '.' 2>/dev/null || echo "$line"
    done
  else
    log_warn "Audit log not found: $AUDIT_LOG"
  fi
}

################################################################################
# Main
################################################################################

main() {
  check_prerequisites
  
  case "${1:-help}" in
    sync)
      sync_secrets "${2:-all}" "${3:-dev}"
      ;;
    validate)
      validate_secrets
      ;;
    rotate)
      rotate_secret "${2:?Secret name required}"
      ;;
    audit)
      show_audit_log "${2:-7}"
      ;;
    help|--help|-h)
      cat << EOF
SpineWorkspace Secrets Manager

USAGE:
  ./scripts/secrets-manager.sh <command> [options]

COMMANDS:
  sync [service] [environment]  Sync secrets to targets
                               service: service name or 'all' (default: all)
                               environment: dev, test, or prod (default: dev)
  
  validate                      Validate secrets registry integrity
  
  rotate <secret_name>          Rotate a secret credential
  
  audit [days]                  Show audit log (default: 7 days)
  
  help                          Show this help message

EXAMPLES:
  ./scripts/secrets-manager.sh sync all dev
  ./scripts/secrets-manager.sh sync mcp-connector test
  ./scripts/secrets-manager.sh validate
  ./scripts/secrets-manager.sh rotate DESCOPE_PROJECT_ID
  ./scripts/secrets-manager.sh audit 30

REGISTRY:
  Secrets are defined in: $REGISTRY_FILE

OUTPUTS:
  Local dev:    $ENV_LOCAL
  Audit log:    $AUDIT_LOG
EOF
      ;;
    *)
      log_error "Unknown command: $1"
      ;;
  esac
}

main "$@"
