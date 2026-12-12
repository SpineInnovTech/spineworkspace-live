# Build from the repository root with --build-arg SERVICE_DIR=services/<name>.
# Only use a Node service that compiles dist/index.js and listens on PORT.
FROM node:22-bookworm-slim AS build
WORKDIR /app
RUN npm install --global pnpm@10.4.1
COPY . .
ARG SERVICE_DIR
RUN sh infra/docker/build-service.sh "$SERVICE_DIR" /out

FROM node:22-bookworm-slim AS runtime
WORKDIR /app
ENV NODE_ENV=production PORT=8080
COPY --from=build /out/ ./
USER node
EXPOSE 8080
CMD ["node", "dist/index.js"]
