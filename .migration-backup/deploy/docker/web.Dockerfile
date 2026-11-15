# web.Dockerfile — Next.js standalone build for apps/web
# Multi-stage build: install → build → runtime
#
# Usage:
#   docker build -f deploy/docker/web.Dockerfile -t iw-web .
#   docker run -p 3000:3000 iw-web

FROM node:22-slim AS base
RUN npm install -g pnpm@10.4.1
WORKDIR /app

# ─── Install stage ───────────────────────────────────────────────────────────
FROM base AS install
COPY pnpm-lock.yaml pnpm-workspace.yaml package.json turbo.json ./
COPY apps/web/package.json apps/web/
# Copy only package.jsons of internal dependencies to satisfy workspace resolution
COPY packages/ ./packages/
COPY services/ ./services/
RUN pnpm install --frozen-lockfile --filter @integratewise/web...

# ─── Build stage ─────────────────────────────────────────────────────────────
FROM base AS build
COPY --from=install /app/node_modules ./node_modules
COPY --from=install /app/apps/web/node_modules ./apps/web/node_modules
COPY . .
RUN pnpm --filter @integratewise/web build

# ─── Runtime stage ───────────────────────────────────────────────────────────
FROM node:22-slim AS runtime
WORKDIR /app

ENV NODE_ENV=production
ENV PORT=3000

COPY --from=build /app/apps/web/.next/standalone ./
COPY --from=build /app/apps/web/.next/static ./apps/web/.next/static
COPY --from=build /app/apps/web/public ./apps/web/public

EXPOSE 3000

CMD ["node", "apps/web/server.js"]
