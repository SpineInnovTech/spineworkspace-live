#!/usr/bin/env bash
# installCommand for every service in the root vercel.json "services" layout.
#
# `vercel dev` (and a Vercel multi-service build) synchronises dependencies for
# each service in parallel. In one pnpm workspace that means several
# `pnpm install` processes writing the same node_modules/.pnpm at the same
# time, which fails with ERR_PNPM_EEXIST on an unrelated package and takes the
# whole dev server down (DEV_SERVICE_START_FAILED). The v0 sandbox host also
# runs its own `pnpm install` right after launching `vercel dev`.
#
# This script makes every service see one consistent workspace install:
#   1. wait for any pnpm install that is already running on this machine
#   2. take a machine-wide lock keyed to this checkout
#   3. run one frozen-lockfile install for the whole workspace
set -euo pipefail

root="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
cd "$root"

lock_file="${TMPDIR:-/tmp}/spineworkspace-install-$(printf '%s' "$root" | md5sum | cut -c1-12).lock"

# True while a `pnpm install` process other than one started here is running.
other_pnpm_install_running() {
  local proc cmd
  for proc in /proc/[0-9]*; do
    [ "${proc#/proc/}" = "$$" ] && continue
    # stderr goes first so a process that exits mid-scan does not print an error.
    cmd="$(tr '\0' '\n' 2>/dev/null < "$proc/cmdline")" || continue
    if printf '%s\n' "$cmd" | grep -qxE '.*/pnpm(\.cjs)?|pnpm' &&
      printf '%s\n' "$cmd" | grep -qx 'install'; then
      return 0
    fi
  done
  return 1
}

wait_for_other_installs() {
  local waited=0 limit=900
  while other_pnpm_install_running; do
    if [ "$waited" -eq 0 ]; then
      echo "service-install: another pnpm install is running, waiting for it to finish"
    fi
    sleep 2
    waited=$((waited + 2))
    if [ "$waited" -ge "$limit" ]; then
      echo "service-install: still busy after ${limit}s, continuing anyway" >&2
      break
    fi
  done
}

run_install() {
  echo "service-install: pnpm install --frozen-lockfile in $root"
  pnpm install --frozen-lockfile --prefer-offline --config.confirmModulesPurge=false
}

wait_for_other_installs

if command -v flock >/dev/null 2>&1; then
  exec 9>"$lock_file"
  flock 9
  # Another service may have started an install between our wait and the lock.
  wait_for_other_installs
  run_install
else
  run_install
fi
