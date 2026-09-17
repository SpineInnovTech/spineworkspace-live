# agent.Dockerfile — for AI agent runtimes that need Node + browser tooling
# Used for: iw-agent-runtime, twin-orchestrator, coding agents
# Includes Playwright/Chromium for browser-agent capabilities.
#
# Usage:
#   docker build -f deploy/docker/agent.Dockerfile --build-arg SERVICE_DIR=services/iw-agent-runtime -t iw-agent-runtime .
#   docker run -p 8080:8080 iw-agent-runtime

FROM node:22-slim AS base
RUN npm install -g pnpm@10.4.1
WORKDIR /app

ARG SERVICE_DIR
ENV SERVICE_DIR=${SERVICE_DIR}

FROM base AS install
COPY pnpm-lock.yaml pnpm-workspace.yaml package.json turbo.json ./
COPY packages/ ./packages/
COPY services/ ./services/
COPY apps/ ./apps/
RUN pnpm install --frozen-lockfile

FROM base AS build
COPY --from=install /app/node_modules ./node_modules
COPY . .
ARG SERVICE_DIR
RUN pnpm --filter $(node -p "require('./${SERVICE_DIR}/package.json').name") build || true

# ─── Runtime with browser support ────────────────────────────────────────────
FROM node:22-slim AS runtime

# Install Chromium dependencies
RUN apt-get update && apt-get install -y \
  chromium \
  libxcomposite1 \
  libxdamage1 \
  libxrandr2 \
  libgbm-dev \
  libasound2 \
  libpangocairo-1.0-0 \
  libatk-bridge2.0-0 \
  libgtk-3-0 \
  libnss3 \
  libxss1 \
  --no-install-recommends \
  && rm -rf /var/lib/apt/lists/*

ENV PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD=1
ENV PLAYWRIGHT_BROWSERS_PATH=/usr/lib/chromium
ENV CHROMIUM_PATH=/usr/bin/chromium

WORKDIR /app

ARG SERVICE_DIR
ENV NODE_ENV=production
ENV PORT=8080

COPY --from=build /app/node_modules ./node_modules
COPY --from=build /app/${SERVICE_DIR} ./${SERVICE_DIR}
COPY --from=build /app/package.json ./package.json
COPY --from=build /app/pnpm-workspace.yaml ./pnpm-workspace.yaml

EXPOSE 8080

CMD ["sh", "-c", "node ${SERVICE_DIR}/dist/index.js || npx tsx ${SERVICE_DIR}/src/index.ts"]
