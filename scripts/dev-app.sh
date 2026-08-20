#!/bin/bash
# Run app dev server with profile
# Usage: ./scripts/dev-app.sh <app-name> [profile]
# Profiles: dev (default), test (customer-zero), prod (external)

APP_NAME=$1
PROFILE=${2:-dev}

if [ -z "$APP_NAME" ]; then
  echo "Usage: ./scripts/dev-app.sh <app-name> [profile]"
  echo "Profiles: dev, test, prod"
  exit 1
fi

APP_DIR="apps/$APP_NAME"

if [ ! -d "$APP_DIR" ]; then
  echo "Error: App directory not found: $APP_DIR"
  exit 1
fi

# Load environment
source scripts/load-env.sh "$APP_NAME" "$PROFILE"

# Run dev server
echo "Starting dev server for $APP_NAME ($PROFILE)..."
cd "$APP_DIR"
npm run dev
cd -
