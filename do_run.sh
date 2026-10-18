#!/bin/bash
DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
if [ -f "$DIR/chk.js" ]; then
  node "$DIR/chk.js"
fi
