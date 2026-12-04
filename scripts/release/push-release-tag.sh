#!/usr/bin/env bash
# Persist one release tag to the Bitbucket origin.
# A GitHub checkout Authorization header is not added. Bitbucket is the source remote.
push_release_tag() {
  local remote_url clean_url
  remote_url="$(git remote get-url origin)"
  clean_url="$(printf '%s' "$remote_url" | sed -E 's#^https://[^/@]*@#https://#')"
  case "$clean_url" in
    git@bitbucket.org:*|git@ssh.bitbucket.org:*|https://bitbucket.org/*|ssh://git@bitbucket.org/*|ssh://git@ssh.bitbucket.org/*)
      git push "$@"
      ;;
    *)
      echo "RELEASE BLOCKED: production tag push requires a bitbucket.org origin" >&2
      return 1
      ;;
  esac
}
