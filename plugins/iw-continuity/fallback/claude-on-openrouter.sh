#!/usr/bin/env bash
# Moved to the iw-fallback plugin (scripts/claude-on-openrouter). This path keeps working:
#   - in the repository:      plugins/iw-continuity/fallback -> plugins/iw-fallback
#   - as installed plugins:   <cache>/<marketplace>/iw-continuity/<version>/fallback
#                             -> <cache>/<marketplace>/iw-fallback/<version>
set -euo pipefail
here="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
for candidate in "${here}/../../iw-fallback/scripts/claude-on-openrouter" "${here}"/../../../iw-fallback/*/scripts/claude-on-openrouter; do
  if [[ -x "${candidate}" ]]; then exec "${candidate}" "$@"; fi
done
echo "claude-on-openrouter now lives in the iw-fallback plugin, which is not installed here. Install it: claude plugin install iw-fallback@integratewise" >&2
exit 1
