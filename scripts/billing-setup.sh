#!/bin/bash
# Minimal Billing Setup Script
# Routes requests to free/low-cost models first

echo "=== Minimal Billing Configuration Setup ==="
echo ""

# Create shell function for cost-aware routing
cat << 'EOF' > ~/.kiro-billing-functions.sh

# Cost-aware model routing function
kiro_route_model() {
  local task_type="$1"
  local model=""
  
  case "$task_type" in
    simple|quick)
      model="auto/best-free"
      ;;
    coding|development)
      model="auto/best-coding-fast"
      ;;
    complex|multi-step)
      model="auto/best-fast"
      ;;
    reasoning|analysis)
      model="auto/best-reasoning"
      ;;
    *)
      model="auto/best-free"
      ;;
  esac
  
  echo "$model"
}

# Get model cost
get_model_cost() {
  local model="$1"
  case "$model" in
    *best-free*)
      echo "free"
      ;;
    *fast*)
      echo "low"
      ;;
    *coding*)
      echo "medium"
      ;;
    *reasoning*)
      echo "high"
      ;;
    *)
      echo "unknown"
      ;;
  esac
}

# Display current billing summary
show_billing_summary() {
  echo "=== Current Billing Configuration ==="
  echo "Default Model: auto/best-free (free tier)"
  echo "OmniRoute Base URL: http://localhost:20128/v1"
  echo "Cloudflare Account: a1bbbb12a32cdbb68dd170b09fe8b5f3"
  echo ""
  echo "Model Pricing:"
  echo "  - auto/best-free: FREE"
  echo "  - auto/best-fast: LOW ($0.05/1M tokens)"
  echo "  - auto/best-coding: MEDIUM ($0.20/1M tokens)"
  echo "  - auto/best-reasoning: HIGH ($0.50/1M tokens)"
}

EOF

echo "✓ Created ~/.kiro-billing-functions.sh"
echo ""

# Create environment variable exports
cat << 'EOF' >> ~/.zshrc.local

# === Minimal Billing Configuration ===
# Default to free tier models
export KIRO_DEFAULT_MODEL="auto/best-free"
export KIRO_BILLING_STRATEGY="minimal"
export KIRO_ROUTE_TO_FREE_FIRST=true

# Free tier models
export KIRO_FREE_MODELS="auto/best-free,auto/fast,opencode-zen/laguna-s-2.1-free"

# Low cost models
export KIRO_LOW_COST_MODELS="auto/best-fast,auto/cheap"

# Medium cost models
export KIRO_MEDIUM_COST_MODELS="auto/best-coding,auto/pro-fast"

# High cost models (only for complex tasks)
export KIRO_HIGH_COST_MODELS="auto/best-reasoning,auto/pro-reasoning"

EOF

echo "✓ Added minimal billing config to ~/.zshrc.local"
echo ""

# Display summary
echo "=== Minimal Billing Setup Complete ==="
echo ""
echo "Default Model: auto/best-free (FREE)"
echo "Billing Strategy: minimal (cost-first)"
echo "Free Tier Priority: enabled"
echo ""
echo "To use this configuration:"
echo "  source ~/.zshrc"
echo ""
echo "Model Routing:"
echo "  - Simple tasks → auto/best-free (free)"
echo "  - Coding tasks → auto/best-coding-fast (low)"
echo "  - Complex tasks → auto/best-fast (low)"
echo "  - Reasoning → auto/best-reasoning (high, only when needed)"
