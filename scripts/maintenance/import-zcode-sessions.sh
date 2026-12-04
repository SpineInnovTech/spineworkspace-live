#!/bin/bash

REPO_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
SOURCE_DIR="${SOURCE_DIR:-${HOME}/dev-spine-vault/session-logs/zcode}"
TARGET_DIR="${TARGET_DIR:-${REPO_ROOT}/docs/zcode-sessions}"

# Create target directory if it doesn't exist
mkdir -p "$TARGET_DIR"

echo "Importing ZCode sessions..."

# Copy log directory
if [ -d "$SOURCE_DIR/log" ]; then
    echo "Copying log directory..."
    cp -r "$SOURCE_DIR/log" "$TARGET_DIR/"
fi

# Copy memories directory
if [ -d "$SOURCE_DIR/memories" ]; then
    echo "Copying memories directory..."
    cp -r "$SOURCE_DIR/memories" "$TARGET_DIR/"
fi

# Copy v2-sessions directory
if [ -d "$SOURCE_DIR/v2-sessions" ]; then
    echo "Copying v2-sessions directory..."
    cp -r "$SOURCE_DIR/v2-sessions" "$TARGET_DIR/"
fi

# Copy README if exists
if [ -f "$SOURCE_DIR/../README.md" ]; then
    cp "$SOURCE_DIR/../README.md" "$TARGET_DIR/"
fi

echo "ZCode session import complete!"
echo "Note: Large artifact directories (artifacts, db, exec, rollout) were skipped to manage repository size."