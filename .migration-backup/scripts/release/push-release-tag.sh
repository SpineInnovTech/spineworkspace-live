#!/usr/bin/env bash
# Persist one release tag. CircleCI's GitHub App checkout stores an Authorization
# header in git config. `git -c http.extraheader=...` adds another value; it does
# not replace the checkout header. GitHub rejects the request when both are sent,
# which cancels publication before any Worker mutation.
push_release_tag() {
  local token auth_b64 remote_url clean_url local_saved global_saved arg status
  local -a rewritten
  token="$(printf '%s' "${GITHUB_TOKEN:-}" | tr -d '\r\n')"
  if [[ -z "$token" ]]; then
    git push "$@"
    return
  fi

  auth_b64="$(printf 'x-access-token:%s' "$token" | base64 | tr -d '\r\n')"
  remote_url="$(git remote get-url origin)"
  clean_url="$(printf '%s' "$remote_url" | sed -E 's#^https://[^/@]*@#https://#')"
  if [[ "$clean_url" != https://github.com/* ]]; then
    echo "RELEASE BLOCKED: production tag push requires an https://github.com origin" >&2
    return 1
  fi

  local_saved="$(mktemp)"
  global_saved="$(mktemp)"
  git config --local --get-all http.https://github.com/.extraheader >"$local_saved" 2>/dev/null || true
  git config --global --get-all http.https://github.com/.extraheader >"$global_saved" 2>/dev/null || true

  restore_saved_headers() {
    local line
    git config --local --unset-all http.https://github.com/.extraheader >/dev/null 2>&1 || true
    git config --global --unset-all http.https://github.com/.extraheader >/dev/null 2>&1 || true
    while IFS= read -r line || [[ -n "${line:-}" ]]; do
      [[ -n "${line:-}" ]] || continue
      git config --local --add http.https://github.com/.extraheader "$line"
    done <"$local_saved"
    while IFS= read -r line || [[ -n "${line:-}" ]]; do
      [[ -n "${line:-}" ]] || continue
      git config --global --add http.https://github.com/.extraheader "$line"
    done <"$global_saved"
    rm -f "$local_saved" "$global_saved"
  }

  git config --local --unset-all http.https://github.com/.extraheader >/dev/null 2>&1 || true
  git config --global --unset-all http.https://github.com/.extraheader >/dev/null 2>&1 || true
  rewritten=()
  for arg in "$@"; do
    if [[ "$arg" == origin ]]; then
      rewritten+=("$clean_url")
    else
      rewritten+=("$arg")
    fi
  done

  set +e
  git -c "credential.helper=" \
    -c "http.https://github.com/.extraheader=AUTHORIZATION: basic ${auth_b64}" \
    push "${rewritten[@]}"
  status=$?
  set -e
  restore_saved_headers
  return "$status"
}
