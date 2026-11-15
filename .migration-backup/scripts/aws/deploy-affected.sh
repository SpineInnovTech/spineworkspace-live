#!/bin/bash
# deploy-affected.sh — build, push, and deploy affected services to ECS Fargate.
# Called by GitHub Actions on merge to main, or manually from the dev box.
#
# Usage: bash scripts/aws/deploy-affected.sh <service-name> [image-tag]
# Example: bash scripts/aws/deploy-affected.sh web latest
set -euo pipefail

SERVICE="${1:-}"
TAG="${2:-latest}"
REGION="${AWS_REGION:-ap-southeast-2}"
ACCOUNT_ID=$(aws sts get-caller-identity --query Account --output text)
PROJECT="spineworkspace-live"
ENV="dev"

if [ -z "$SERVICE" ]; then
  echo "Usage: $0 <service-name> [image-tag]"
  echo "Available: web, marketing, platform, auth, gateway, hermes, ..."
  exit 1
fi

ECR_URI="${ACCOUNT_ID}.dkr.ecr.${REGION}.amazonaws.com"
REPO="${PROJECT}/${ENV}/${SERVICE}"
IMAGE="${ECR_URI}/${REPO}:${TAG}"
CLUSTER="${PROJECT}-${ENV}"

echo "=== Deploying ${SERVICE} (tag: ${TAG}) to ECS cluster ${CLUSTER} ==="

# Authenticate Docker to ECR
echo ">> Authenticating to ECR..."
aws ecr get-login-password --region "$REGION" | docker login --username AWS --password-stdin "$ECR_URI"

# Build image
echo ">> Building image..."
DOCKERFILE="deploy/docker/web.Dockerfile"
if [ "$SERVICE" != "web" ] && [ "$SERVICE" != "marketing" ] && [ "$SERVICE" != "platform" ] && [ "$SERVICE" != "auth" ]; then
  DOCKERFILE="deploy/docker/node-service.Dockerfile"
  docker build -f "$DOCKERFILE" --build-arg SERVICE_DIR="services/${SERVICE}" -t "$IMAGE" .
else
  docker build -f "$DOCKERFILE" -t "$IMAGE" .
fi

# Push image
echo ">> Pushing to ECR..."
docker push "$IMAGE"

# Update ECS service
TASK_FAMILY="${PROJECT}-${ENV}-${SERVICE}"
echo ">> Updating ECS task definition..."
CURRENT_TASK=$(aws ecs describe-task-definition \
  --task-definition "$TASK_FAMILY" \
  --region "$REGION" \
  --query 'taskDefinition' --output json)

NEW_TASK=$(echo "$CURRENT_TASK" | jq \
  --arg IMAGE "$IMAGE" \
  '.containerDefinitions[0].image = $IMAGE | del(.taskDefinitionArn, .revision, .status, .requiresAttributes, .compatibilities, .registeredAt, .registeredBy)')

NEW_ARN=$(aws ecs register-task-definition \
  --cli-input-json "$NEW_TASK" \
  --region "$REGION" \
  --query 'taskDefinition.taskDefinitionArn' --output text)

echo ">> Updating ECS service..."
aws ecs update-service \
  --cluster "$CLUSTER" \
  --service "${PROJECT}-${ENV}-${SERVICE}" \
  --task-definition "$NEW_ARN" \
  --region "$REGION"

echo ">> Waiting for service to stabilize..."
aws ecs wait services-stable \
  --cluster "$CLUSTER" \
  --services "${PROJECT}-${ENV}-${SERVICE}" \
  --region "$REGION" || echo "WARNING: Service not yet stable. Check logs."

echo "=== Deploy complete: ${SERVICE} ==="
