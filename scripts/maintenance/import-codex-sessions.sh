#!/bin/bash

REPO_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
SOURCE_DIR="${SOURCE_DIR:-${HOME}/Library/Mobile Documents/com~apple~CloudDocs/Documents/Codex}"
TARGET_DIR="${TARGET_DIR:-${REPO_ROOT}/docs/codex-sessions}"

# Create target directory if it doesn't exist
mkdir -p "$TARGET_DIR"

# Get list of recent sessions (last 10 days)
echo "Importing recent Codex sessions..."

find "$SOURCE_DIR" -maxdepth 1 -type d -name "2026-*" -print0 | sort -rz | while IFS= read -r -d '' date_dir; do
    session_name=$(basename "$date_dir")
    echo "Copying session: $session_name"
    
    if [ ! -d "$TARGET_DIR/$session_name" ]; then
        cp -r "$date_dir" "$TARGET_DIR/"
        echo "✓ Copied $session_name"
    else
        echo "⊘ Skipped $session_name (already exists)"
    fi
done

echo "Codex session import complete!"