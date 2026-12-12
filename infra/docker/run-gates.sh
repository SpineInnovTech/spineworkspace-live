#!/usr/bin/env bash
# Optional, local-only reproduction for a reviewed commit. No publication.
set -euo pipefail
cd "$(git rev-parse --show-toplevel)"
tmp=$(mktemp -d)
db=
runner="spine-gates-${RANDOM}-$$"
cleanup() {
  local status=$?
  if docker container inspect "$runner" >/dev/null 2>&1; then
    docker rm -fv "$runner" >/dev/null || status=1
  fi
  if [[ -n "$db" ]]; then docker rm -fv "$db" >/dev/null || status=1; fi
  rm -rf "$tmp"
  exit "$status"
}
trap cleanup EXIT
trap 'exit 130' INT TERM
git rev-parse --verify refs/remotes/origin/main >/dev/null
echo "Testing committed HEAD $(git rev-parse HEAD). Uncommitted files are excluded."
git bundle create "$tmp/source.bundle" HEAD refs/remotes/origin/main
git show HEAD:bitbucket-pipelines.yml | python3 infra/docker/gate-plan.py "$tmp"
# The DB listens only on loopback in its own network namespace, with no published ports.
db=$(docker run -d -e POSTGRES_HOST_AUTH_METHOD=trust -e POSTGRES_DB=postgres \
  "$(cat "$tmp/postgres")" -c listen_addresses=127.0.0.1)
for attempt in {1..60}; do
  if docker exec "$db" pg_isready -q -h 127.0.0.1 -U postgres; then break; fi
  if [[ $attempt == 60 ]]; then echo "PostgreSQL did not become ready" >&2; exit 1; fi
  sleep 1
done

run_step() {
  local step=$1
  shift
  docker run --rm --name "$runner" "$@" --mount "type=bind,src=$tmp,dst=/input,readonly" \
    --workdir /checkout node:22 bash -ec '
      git init -q
      git fetch -q /input/source.bundle HEAD:refs/heads/candidate refs/remotes/origin/main:refs/remotes/origin/main
      git checkout -q --detach refs/heads/candidate
      bash "/input/$1.sh"
    ' bash "$step"
}
run_step required --network "container:$db"
docker rm -fv "$db" >/dev/null
db=
# Run the memory-heavy web authority step in its own clean clone.
run_step web
echo "Local checks finished. Secured vault verification still belongs to Bitbucket."
