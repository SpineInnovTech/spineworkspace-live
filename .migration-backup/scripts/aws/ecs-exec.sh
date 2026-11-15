#!/bin/bash
# ecs-exec.sh — open a shell inside a running ECS container via ECS Exec.
# Does NOT use SSH. Uses SSM under the hood via aws ecs execute-command.
#
# Usage: bash scripts/aws/ecs-exec.sh <service-name>
# Example: bash scripts/aws/ecs-exec.sh web
set -euo pipefail

SERVICE="${1:-}"
REGION="${AWS_REGION:-ap-southeast-2}"
PROJECT="spineworkspace-live"
ENV="dev"
CLUSTER="${PROJECT}-${ENV}"

if [ -z "$SERVICE" ]; then
  echo "Usage: $0 <service-name>"
  echo "Available services:"
  aws ecs list-services --cluster "$CLUSTER" --region "$REGION" --output text 2>/dev/null || echo "  (cluster not found)"
  exit 1
fi

FULL_SERVICE="${PROJECT}-${ENV}-${SERVICE}"

# Find a running task
TASK_ARN=$(aws ecs list-tasks \
  --cluster "$CLUSTER" \
  --service-name "$FULL_SERVICE" \
  --region "$REGION" \
  --query 'taskArns[0]' --output text 2>/dev/null || echo "")

if [ -z "$TASK_ARN" ] || [ "$TASK_ARN" = "None" ]; then
  echo "No running tasks for service $FULL_SERVICE"
  exit 1
fi

echo "Connecting to task ${TASK_ARN}..."

aws ecs execute-command \
  --cluster "$CLUSTER" \
  --task "$TASK_ARN" \
  --container "$SERVICE" \
  --interactive \
  --command "/bin/bash" \
  --region "$REGION"
