#!/bin/bash

##############################################################################
# Multi-Agent Orchestration Deployment Verification Script
#
# Usage: ./scripts/verify-multi-agent-deployment.sh [--production] [--verbose]
#
# Verifies:
# 1. Agent registration
# 2. Inter-agent communication
# 3. Shared memory
# 4. Pipeline orchestration
# 5. MCP server
# 6. Spine audit trail
##############################################################################

set -e

# Configuration
API_URL="${API_URL:-https://api.integratewise.ai}"
MCP_URL="${MCP_URL:-https://mcp.integratewise.ai}"
TOKEN="${DEPLOY_TOKEN:-}"
TENANT_ID="${TENANT_ID:-integratewise}"
ENVIRONMENT="${ENVIRONMENT:-staging}"
VERBOSE="${VERBOSE:-0}"

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Helper functions
log_info() { echo -e "${BLUE}ℹ${NC} $1"; }
log_success() { echo -e "${GREEN}✓${NC} $1"; }
log_warning() { echo -e "${YELLOW}⚠${NC} $1"; }
log_error() { echo -e "${RED}✗${NC} $1"; exit 1; }

verbose() {
  if [ "$VERBOSE" = "1" ]; then
    echo "  $1"
  fi
}

# Parse arguments
while [[ $# -gt 0 ]]; do
  case $1 in
    --production) ENVIRONMENT="production"; shift ;;
    --verbose) VERBOSE=1; shift ;;
    *) log_error "Unknown argument: $1" ;;
  esac
done

echo "═══════════════════════════════════════════════════════════════"
echo "  Multi-Agent Orchestration Deployment Verification"
echo "═══════════════════════════════════════════════════════════════"
echo "Environment:  $ENVIRONMENT"
echo "API URL:      $API_URL"
echo "MCP URL:      $MCP_URL"
echo "Tenant ID:    $TENANT_ID"
echo "═══════════════════════════════════════════════════════════════"
echo ""

# Check prerequisites
if [ -z "$TOKEN" ]; then
  log_warning "DEPLOY_TOKEN not set. Using public endpoints (limited access)."
fi

PASSED=0
FAILED=0
TESTS=0

# Test 1: Agent Registry
echo "TEST 1: Agent Registry"
TESTS=$((TESTS + 1))
log_info "Checking Twin Agent registration..."

RESPONSE=$(curl -s -X GET "$API_URL/v1/agents/lee-twin-1" \
  -H "Authorization: Bearer $TOKEN" \
  -H "X-Tenant-ID: $TENANT_ID" 2>/dev/null || echo "{}")

if echo "$RESPONSE" | grep -q "lee-twin-1"; then
  log_success "Twin Agent (lee-twin-1) registered"
  verbose "Response: $RESPONSE"
  PASSED=$((PASSED + 1))
else
  log_error "Twin Agent not found. Registry may not be initialized."
  FAILED=$((FAILED + 1))
fi

# Test 2: List All Agents
echo ""
echo "TEST 2: List Active Agents"
TESTS=$((TESTS + 1))
log_info "Querying active agents..."

RESPONSE=$(curl -s -X GET "$API_URL/v1/agents/registry" \
  -H "Authorization: Bearer $TOKEN" \
  -H "X-Tenant-ID: $TENANT_ID" 2>/dev/null || echo "[]")

AGENT_COUNT=$(echo "$RESPONSE" | grep -o '"agent_id"' | wc -l)
if [ "$AGENT_COUNT" -ge 1 ]; then
  log_success "Found $AGENT_COUNT active agents"
  verbose "Agents: $(echo "$RESPONSE" | grep -o '"agent_id":"[^"]*"')"
  PASSED=$((PASSED + 1))
else
  log_warning "No agents found in registry"
  FAILED=$((FAILED + 1))
fi

# Test 3: Inter-Agent Communication
echo ""
echo "TEST 3: Inter-Agent Communication"
TESTS=$((TESTS + 1))
log_info "Testing message send from Twin to CSM Agent..."

MSG_ID=$(date +%s%N)
RESPONSE=$(curl -s -X POST "$API_URL/v1/agents/lee-twin-1/send" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -H "X-Tenant-ID: $TENANT_ID" \
  -d "{
    \"receiver_agent_id\": \"csm-agent-1\",
    \"message_type\": \"request\",
    \"payload\": {
      \"tool_name\": \"score_lead\",
      \"params\": { \"lead_id\": \"test-$MSG_ID\" }
    }
  }" 2>/dev/null || echo "{}")

if echo "$RESPONSE" | grep -q "message_id"; then
  log_success "Inter-agent message sent successfully"
  verbose "Message ID: $(echo "$RESPONSE" | grep -o '"message_id":"[^"]*"')"
  PASSED=$((PASSED + 1))
  
  # Store for later retrieval test
  LAST_MESSAGE_ID=$(echo "$RESPONSE" | grep -o '"message_id":"[^"]*"' | cut -d'"' -f4)
else
  log_warning "Message send failed or returned unexpected format"
  verbose "Response: $RESPONSE"
  FAILED=$((FAILED + 1))
fi

# Test 4: Agent Inbox
echo ""
echo "TEST 4: Agent Inbox Retrieval"
TESTS=$((TESTS + 1))
log_info "Checking CSM Agent inbox..."

RESPONSE=$(curl -s -X GET "$API_URL/v1/agents/csm-agent-1/inbox" \
  -H "Authorization: Bearer $TOKEN" \
  -H "X-Tenant-ID: $TENANT_ID" 2>/dev/null || echo "{}")

if echo "$RESPONSE" | grep -q "message" || echo "$RESPONSE" | grep -q "\\["; then
  log_success "CSM Agent inbox retrieved"
  verbose "Response: $RESPONSE"
  PASSED=$((PASSED + 1))
else
  log_warning "Inbox retrieval returned unexpected format"
  FAILED=$((FAILED + 1))
fi

# Test 5: Shared Memory - Save
echo ""
echo "TEST 5: Shared Memory - Save"
TESTS=$((TESTS + 1))
log_info "Saving memory entry..."

RESPONSE=$(curl -s -X POST "$API_URL/v1/memory/save" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -H "X-Tenant-ID: $TENANT_ID" \
  -d "{
    \"content\": \"Deployment verification memory - $(date +%s)\",
    \"scope\": \"global\",
    \"tags\": [\"verification\", \"test\"],
    \"agent_id\": \"lee-twin-1\"
  }" 2>/dev/null || echo "{}")

if echo "$RESPONSE" | grep -q "id"; then
  log_success "Memory entry saved successfully"
  verbose "Memory ID: $(echo "$RESPONSE" | grep -o '"id":"[^"]*"')"
  PASSED=$((PASSED + 1))
  
  MEMORY_ID=$(echo "$RESPONSE" | grep -o '"id":"[^"]*"' | head -1 | cut -d'"' -f4)
else
  log_warning "Memory save failed"
  verbose "Response: $RESPONSE"
  FAILED=$((FAILED + 1))
fi

# Test 6: Shared Memory - Query
echo ""
echo "TEST 6: Shared Memory - Query"
TESTS=$((TESTS + 1))
log_info "Querying memory entries..."

RESPONSE=$(curl -s -X GET "$API_URL/v1/memory?scope=global&tags=verification" \
  -H "Authorization: Bearer $TOKEN" \
  -H "X-Tenant-ID: $TENANT_ID" 2>/dev/null || echo "{}")

if echo "$RESPONSE" | grep -q "content" || echo "$RESPONSE" | grep -q "items"; then
  log_success "Memory query successful"
  verbose "Response: $RESPONSE"
  PASSED=$((PASSED + 1))
else
  log_warning "Memory query returned unexpected format"
  FAILED=$((FAILED + 1))
fi

# Test 7: Pipeline Task Submission
echo ""
echo "TEST 7: Pipeline Task Submission"
TESTS=$((TESTS + 1))
log_info "Submitting lead scoring pipeline task..."

RESPONSE=$(curl -s -X POST "$API_URL/v1/pipelines/execute" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -H "X-Tenant-ID: $TENANT_ID" \
  -d "{
    \"task_type\": \"lead_score\",
    \"params\": { \"lead_id\": \"verification-$(date +%s)\" }
  }" 2>/dev/null || echo "{}")

if echo "$RESPONSE" | grep -q "task_id"; then
  log_success "Pipeline task submitted successfully"
  verbose "Task ID: $(echo "$RESPONSE" | grep -o '"task_id":"[^"]*"')"
  PASSED=$((PASSED + 1))
  
  TASK_ID=$(echo "$RESPONSE" | grep -o '"task_id":"[^"]*"' | cut -d'"' -f4)
else
  log_warning "Pipeline task submission failed"
  verbose "Response: $RESPONSE"
  FAILED=$((FAILED + 1))
fi

# Test 8: MCP Server - Tools List
echo ""
echo "TEST 8: MCP Server - List Tools"
TESTS=$((TESTS + 1))
log_info "Checking MCP server tools..."

RESPONSE=$(curl -s -X POST "$MCP_URL/v1/messages" \
  -H "Content-Type: application/json" \
  -d '{
    "jsonrpc": "2.0",
    "id": 1,
    "method": "tools/list"
  }' 2>/dev/null || echo "{}")

TOOL_COUNT=$(echo "$RESPONSE" | grep -o '"name"' | wc -l)
if [ "$TOOL_COUNT" -ge 10 ]; then
  log_success "MCP server operational with $TOOL_COUNT tools"
  verbose "Tools: $(echo "$RESPONSE" | grep -o '"name":"[^"]*"' | head -5)..."
  PASSED=$((PASSED + 1))
else
  log_warning "MCP server returned fewer than expected tools ($TOOL_COUNT)"
  FAILED=$((FAILED + 1))
fi

# Test 9: Spine Event Query
echo ""
echo "TEST 9: Spine Event Query"
TESTS=$((TESTS + 1))
log_info "Querying Spine events..."

RESPONSE=$(curl -s -X GET "$API_URL/v1/spine/events?type=decision&limit=10" \
  -H "Authorization: Bearer $TOKEN" \
  -H "X-Tenant-ID: $TENANT_ID" 2>/dev/null || echo "{}")

if echo "$RESPONSE" | grep -q "event" || echo "$RESPONSE" | grep -q "\\["; then
  log_success "Spine events retrieved"
  verbose "Response: $RESPONSE"
  PASSED=$((PASSED + 1))
else
  log_warning "Spine query returned unexpected format"
  FAILED=$((FAILED + 1))
fi

# Test 10: Latency Measurement
echo ""
echo "TEST 10: Performance - Inter-Agent Latency"
TESTS=$((TESTS + 1))
log_info "Measuring inter-agent communication latency..."

START=$(date +%s%N)
RESPONSE=$(curl -s -X POST "$API_URL/v1/agents/lee-twin-1/send" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -H "X-Tenant-ID: $TENANT_ID" \
  -d "{
    \"receiver_agent_id\": \"csm-agent-1\",
    \"message_type\": \"request\",
    \"payload\": { \"test\": \"latency\" }
  }" 2>/dev/null || echo "{}")
END=$(date +%s%N)

LATENCY_MS=$(( (END - START) / 1000000 ))

if [ "$LATENCY_MS" -lt 100 ]; then
  log_success "Inter-agent latency: ${LATENCY_MS}ms (✓ <100ms target)"
  PASSED=$((PASSED + 1))
elif [ "$LATENCY_MS" -lt 200 ]; then
  log_warning "Inter-agent latency: ${LATENCY_MS}ms (⚠ acceptable but above 100ms target)"
  PASSED=$((PASSED + 1))
else
  log_warning "Inter-agent latency: ${LATENCY_MS}ms (✗ above 200ms threshold)"
  FAILED=$((FAILED + 1))
fi

# Summary
echo ""
echo "═══════════════════════════════════════════════════════════════"
echo "  VERIFICATION RESULTS"
echo "═══════════════════════════════════════════════════════════════"
echo ""
echo "Total Tests:  $TESTS"
echo -e "Passed:       ${GREEN}$PASSED${NC}"
echo -e "Failed:       ${RED}$FAILED${NC}"
echo ""

if [ "$FAILED" -eq 0 ]; then
  echo -e "${GREEN}✓ All tests passed!${NC}"
  echo ""
  echo "Multi-agent orchestration is operational:"
  echo "  • Agents registered and discoverable"
  echo "  • Inter-agent communication working"
  echo "  • Shared memory accessible"
  echo "  • Pipeline orchestration active"
  echo "  • MCP server operational"
  echo "  • Spine audit trail recording events"
  echo ""
  echo "Status: READY FOR PRODUCTION"
  exit 0
else
  echo -e "${RED}✗ Some tests failed${NC}"
  echo ""
  echo "Failed items need investigation before production deployment."
  echo "Review logs above and check:"
  echo "  • Agent registration status"
  echo "  • Database connectivity"
  echo "  • Service bindings configuration"
  echo "  • Network connectivity"
  exit 1
fi

