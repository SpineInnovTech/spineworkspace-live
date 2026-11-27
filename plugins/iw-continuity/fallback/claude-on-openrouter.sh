#!/usr/bin/env bash
# Moved to the iw-fallback plugin: plugins/iw-fallback/bin/claude-on-openrouter.
# Kept so this documented path keeps working inside the repository.
exec "$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)/../../iw-fallback/bin/claude-on-openrouter" "$@"
