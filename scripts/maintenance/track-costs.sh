#!/bin/bash
# Cost Tracking Script for Minimal Billing
# Tracks token usage and costs by model

COST_FILE="${COST_FILE:-${HOME}/.kiro-costs.json}"

# Initialize cost file if not exists
if [ ! -f "$COST_FILE" ]; then
  echo '{"models": {}, "total": 0, "daily": {}, "weekly": {}}' > "$COST_FILE"
fi

# Function to record a task
record_task() {
  local model="$1"
  local tokens="$2"
  local cost_per_million="$3"
  
  if [ -z "$model" ] || [ -z "$tokens" ]; then
    echo "Usage: record_task <model> <tokens> [cost_per_million]"
    return 1
  fi
  
  # Calculate cost
  if [ -z "$cost_per_million" ]; then
    # Default pricing based on model name
    case "$model" in
      *best-free*) cost_per_million=0 ;;
      *fast*) cost_per_million=0.05 ;;
      *free*) cost_per_million=0 ;;
      *cheap*) cost_per_million=0.10 ;;
      *coding*) cost_per_million=0.20 ;;
      *reasoning*) cost_per_million=0.50 ;;
      *) cost_per_million=0.10 ;;
    esac
  fi
  
  local cost=$(echo "scale=6; $tokens * $cost_per_million / 1000000" | bc)
  
  echo "  Model: $model"
  echo "  Tokens: $tokens"
  echo "  Cost per million: \$${cost_per_million}"
  echo "  Cost: \$$(printf '%.6f' $cost)"
  
  # Update cost file (simplified - for production use proper JSON handling)
  local total=$(jq -r '.total + '"$cost" "$COST_FILE")
  jq ".total = $total | .models[\"$model\"] += $tokens" "$COST_FILE" > "${COST_FILE}.tmp" && mv "${COST_FILE}.tmp" "$COST_FILE"
  
  echo "  Total spent: \$$(jq -r '.total' "$COST_FILE")"
}

# Function to show current costs
show_costs() {
  if [ -f "$COST_FILE" ]; then
    echo "=== Cost Summary ==="
    echo "Total Spent: \$$(jq -r '.total' "$COST_FILE")"
    echo ""
    echo "Usage by Model:"
    jq -r '.models | to_entries | .[] | "  \(.key): \(.value) tokens"' "$COST_FILE" 2>/dev/null || echo "  No usage data yet"
  else
    echo "No cost data yet. Run tasks with record_task to track."
  fi
}

# Function to show pricing guide
show_pricing() {
  echo "=== BYOK Model Pricing (Minimal Billing) ==="
  echo ""
  echo "Free Tier:"
  echo "  - auto/best-free: FREE"
  echo "  - opencode-zen/laguna-s-2.1-free: FREE"
  echo ""
  echo "Low Cost ($0.05/1M tokens):"
  echo "  - auto/best-fast"
  echo "  - auto/fast"
  echo ""
  echo "Medium Cost ($0.20/1M tokens):"
  echo "  - auto/best-coding"
  echo "  - @cf/meta/llama-3.3-70b-instruct-fp8-fast"
  echo ""
  echo "High Cost ($0.50/1M tokens):"
  echo "  - auto/best-reasoning"
  echo "  - auto/pro-reasoning"
}

# Main command handler
case "${1:-help}" in
  record)
    record_task "$2" "$3" "$4"
    ;;
  show)
    show_costs
    ;;
  pricing)
    show_pricing
    ;;
  help|*)
    echo "Usage: $0 {record|show|pricing} [args]"
    echo ""
    echo "Commands:"
    echo "  record <model> <tokens> [cost] - Record a task"
    echo "  show                           - Show cost summary"
    echo "  pricing                        - Show model pricing"
    echo ""
    echo "Examples:"
    echo "  $0 record auto/best-free 10000"
    echo "  $0 show"
    echo "  $0 pricing"
    ;;
esac
