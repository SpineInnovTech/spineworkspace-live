# Optional Next.js standalone target for this repository's apps/web.
FROM node:22-bookworm-slim AS build
WORKDIR /app
RUN npm install --global pnpm@10.4.1
COPY . .
ENV NODE_OPTIONS=--max-old-space-size=3072
RUN pnpm install --frozen-lockfile \
    && pnpm -r --filter './packages/*' build \
    && pnpm --dir apps/web run build

# Next can place the entry under apps/web when tracing monorepo dependencies.
WORKDIR /app/apps/web
RUN set -eu; \
    entry=server.js; \
    if [ -f .next/standalone/apps/web/server.js ]; then entry=apps/web/server.js; fi; \
    node --check ".next/standalone/$entry"; \
    appdir=".next/standalone/$(dirname "$entry")"; \
    mkdir -p "$appdir/.next"; \
    cp -a .next/static "$appdir/.next/"; \
    cp -a public "$appdir/"; \
    ln -s "$entry" .next/standalone/start.cjs

FROM node:22-bookworm-slim AS runtime
WORKDIR /app
ENV NODE_ENV=production PORT=3000
COPY --from=build --chown=node:node /app/apps/web/.next/standalone ./
USER node
EXPOSE 3000
CMD ["node", "start.cjs"]
