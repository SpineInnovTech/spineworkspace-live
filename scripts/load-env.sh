#!/bin/bash
# Load environment file based on deployment profile
# Usage: source scripts/load-env.sh <app-name> <profile>
# Profiles: dev, test (customer-zero), prod (external)

APP_NAME=$1
PROFILE=$2

if [ -z "$APP_NAME" ] || [ -z "$PROFILE" ]; then
  echo "Usage: source scripts/load-env.sh <app-name> <profile>"
  echo "Profiles: dev, test, prod"
  exit 1
fi

ENV_DIR="apps/$APP_NAME/env"
ENV_FILE="$ENV_DIR/.env.$PROFILE"

if [ ! -f "$ENV_FILE" ]; then
  echo "Error: Environment file not found: $ENV_FILE"
  exit 1
fi

echo "Loading environment for $APP_NAME ($PROFILE)..."
set -a
source "$ENV_FILE"
set +a

echo "Environment loaded: $APP_NAME ($PROFILE)"
echo "APP_URL: $NEXT_PUBLIC_APP_URL"
echo "API_URL: $NEXT_PUBLIC_API_URL"
