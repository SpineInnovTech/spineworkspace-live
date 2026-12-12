# Build from the repository root with --build-arg SERVICE_DIR=services/<name>.
# Only use a Node service that compiles dist/index.js and listens on PORT.
FROM node:22-bookworm-slim AS build
WORKDIR /app
RUN npm install --global pnpm@10.4.1
COPY . .
ARG SERVICE_DIR
RUN sh infra/docker/build-service.sh "$SERVICE_DIR" /out

FROM node:22-bookworm-slim AS runtime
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
ENV NODE_ENV=production PORT=8080
COPY --from=build /out/ ./
USER node
EXPOSE 8080
CMD ["node", "dist/index.js"]
