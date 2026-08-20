#!/bin/bash
# Deploy app to a specific profile
# Usage: ./scripts/deploy-app.sh <app-name> <profile>
# Profiles: dev, test (customer-zero), prod (external)

APP_NAME=$1
PROFILE=$2

if [ -z "$APP_NAME" ] || [ -z "$PROFILE" ]; then
  echo "Usage: ./scripts/deploy-app.sh <app-name> <profile>"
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

# Deploy based on app type
if [ -f "$APP_DIR/wrangler.toml" ]; then
  echo "Deploying $APP_NAME as Cloudflare Worker..."
  cd "$APP_DIR"
  wrangler deploy --env "$PROFILE"
  cd -
else
  echo "Deploying $APP_NAME as Next.js app..."
  cd "$APP_DIR"
  npm run build
  # Deploy to Vercel or Cloudflare Pages
  echo "TODO: Add Vercel or Cloudflare Pages deployment"
  cd -
fi
