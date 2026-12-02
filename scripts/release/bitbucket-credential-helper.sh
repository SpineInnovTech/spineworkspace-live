#!/usr/bin/env bash
# Git credential helper for the canonical Bitbucket repository.
#
# Bitbucket retired app passwords for new use; this helper expects an OAuth access token or a
# repository/workspace access token, which Bitbucket accepts as the password for the fixed
# username `x-token-auth`.
#
# The token is never stored in the repository or in git config. It comes from the environment at
# the moment git asks, which is how `infisical run` injects it:
#
#   infisical run --projectId 6b21acb7-79c9-48bf-82e7-bf1a4dc9c031 --env prod --path /bitbucket --silent \
#     -- git -c credential.helper='!scripts/release/bitbucket-credential-helper.sh' push bitbucket HEAD:main
#
# With no token present the helper prints nothing and git fails closed instead of prompting.
case "$1" in
  get)
    token="${BITBUCKET_ACCESS_TOKEN:-}"
    [ -z "${token}" ] && exit 0
    printf 'username=%s\n' "x-token-auth"
    printf 'password=%s\n' "${token}"
    ;;
  store|erase)
    exit 0
    ;;
esac
exit 0
