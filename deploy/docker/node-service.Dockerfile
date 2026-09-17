# node-service.Dockerfile — generic Node.js service container
# Used for Worker services that are being migrated from Cloudflare Workers to
# Node.js containers. The service must export an HTTP server on PORT.
#
# Usage:
#   docker build -f deploy/docker/node-service.Dockerfile --build-arg SERVICE_DIR=services/gateway -t iw-gateway .
#   docker run -p 8080:8080 iw-gateway

FROM node:22-slim AS base
RUN npm install -g pnpm@10.4.1
WORKDIR /app

ARG SERVICE_DIR
ENV SERVICE_DIR=${SERVICE_DIR}

# ─── Install stage ───────────────────────────────────────────────────────────
FROM base AS install
COPY pnpm-lock.yaml pnpm-workspace.yaml package.json turbo.json ./
COPY packages/ ./packages/
COPY services/ ./services/
COPY apps/ ./apps/
RUN pnpm install --frozen-lockfile

# ─── Build stage ─────────────────────────────────────────────────────────────
FROM base AS build
COPY --from=install /app/node_modules ./node_modules
COPY . .
ARG SERVICE_DIR
RUN pnpm --filter $(node -p "require('./${SERVICE_DIR}/package.json').name") build || true

# ─── Runtime stage ───────────────────────────────────────────────────────────
FROM node:22-slim AS runtime
WORKDIR /app

ARG SERVICE_DIR
ENV NODE_ENV=production
ENV PORT=8080

COPY --from=build /app/node_modules ./node_modules
COPY --from=build /app/${SERVICE_DIR} ./${SERVICE_DIR}
COPY --from=build /app/package.json ./package.json
COPY --from=build /app/pnpm-workspace.yaml ./pnpm-workspace.yaml

EXPOSE 8080

# The service must start an HTTP server on PORT
CMD ["sh", "-c", "node ${SERVICE_DIR}/dist/index.js || npx tsx ${SERVICE_DIR}/src/index.ts"]
