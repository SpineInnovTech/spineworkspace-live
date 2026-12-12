# Local release checks

Bitbucket owns the release decision for this repository. A Docker image is an optional portability check. The consolidated application in `spineworkspace-live-1` has a separate MySQL contract.

## Reproduce the two Bitbucket steps

Use a trusted, full clone with Git, Docker Engine, Python 3 and PyYAML. Run from the root on a development machine or an existing sandbox.

```sh
git fetch origin main
bash infra/docker/run-gates.sh
```

The runner bundles committed HEAD and origin/main for the proof checks. It reads the two default steps directly from the committed pipeline. It uses Node 22, pnpm 10.4.1, a frozen install and the package build before the downstream checks. The required step gets its own pinned PostgreSQL instance on loopback port 5432. No ports are published. The web authority step gets a fresh container and its own 3072 MB heap after database cleanup. A failure stops the run. No deployment, registry login, Docker socket, customer database, host environment file or vault token is passed through.

The local vault script reports a skip without a token. Require the secured Bitbucket result before promotion. Local success cannot authorize a release. A short or shallow clone may lack the history needed for the proof and vault checks.

## Optional images

Use the service or browser-agent image only for a Node application with a real build script, a packaged `dist/index.js` and an HTTP listener on `PORT`. Worker-only targets keep their existing Cloudflare path. Choose an eligible workspace directory explicitly.

```sh
docker build -f infra/docker/node-service.Dockerfile --build-arg SERVICE_DIR="${SERVICE_DIR:?select a Node service}" .
docker build -f infra/docker/agent.Dockerfile --build-arg SERVICE_DIR="${SERVICE_DIR:?select a Node service}" .
```

The web image requires the Next standalone output in this repository. None of the image builds trigger a deployment.

Run `bash infra/docker/test-build.sh` with Node 22 and pnpm 10.4.1 for a small offline fixture covering the packaging contract and failure paths. The fixture does not need a Docker daemon.
