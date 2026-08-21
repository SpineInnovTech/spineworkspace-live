#!/bin/bash
# Prompt 2: Repository Audit Script
# Classifies all apps/* directories against canonical ownership model

REPO_ROOT="/workspace/github__integratewise__integratewise-live"
OUTPUT_DIR="$REPO_ROOT/docs/prompt2"
REPORT_FILE="$OUTPUT_DIR/AUDIT_REPORT.md"

mkdir -p "$OUTPUT_DIR"

echo "# Prompt 2: Repository Audit Report" > "$REPORT_FILE"
echo "Generated: $(date)" >> "$REPORT_FILE"
echo "" >> "$REPORT_FILE"

# Function to count TypeScript files
count_ts_files() {
    local dir="$1"
    find "$dir" -type f \( -name "*.ts" -o -name "*.tsx" \) | wc -l
}

# Function to get package name
get_package_name() {
    local dir="$1"
    if [ -f "$dir/package.json" ]; then
        grep '"name"' "$dir/package.json" | head -1 | cut -d'"' -f4
    else
        echo "N/A"
    fi
}

# Function to check for specific patterns
check_pattern() {
    local dir="$1"
    local pattern="$2"
    grep -r "$pattern" "$dir" --include="*.ts" --include="*.tsx" 2>/dev/null | wc -l
}

# Header
echo "## Executive Summary" >> "$REPORT_FILE"
echo "" >> "$REPORT_FILE"
echo "| App | Package Name | TS Files | Classification | Action Required |" >> "$REPORT_FILE"
echo "|-----|--------------|----------|----------------|-----------------|" >> "$REPORT_FILE"

# Audit each app
APPS_DIR="$REPO_ROOT/apps"

for app_dir in "$APPS_DIR"/*/; do
    # Skip non-directories and special files
    [ -d "$app_dir" ] || continue
    
    app_name=$(basename "$app_dir")
    
    # Skip special files
    [[ "$app_name" == DEPLOYMENT_PROFILES.md ]] && continue
    [[ "$app_name" == workspace ]] && continue
    
    pkg_name=$(get_package_name "$app_dir")
    ts_count=$(count_ts_files "$app_dir")
    
    # Determine classification based on patterns
    classification="UNKNOWN"
    action="TBD"
    
    # Check for workbench/runtime patterns (should only be in apps/web)
    workbench_patterns=$(check_pattern "$app_dir" "Workbench\|ProjectionHost\|TwinSurface\|CanvasRuntime")
    spine_patterns=$(check_pattern "$app_dir" "Spine\|spine\|D1\|Neon" | grep -v "node_modules" | wc -l)
    
    # Check for auth patterns (should only be in apps/one-access)
    auth_patterns=$(check_pattern "$app_dir" "signin\|signup\|Clerk\|NextAuth\|session")
    
    # Check for Gateway usage
    gateway_patterns=$(check_pattern "$app_dir" "Gateway\|gateway")
    
    # Check for direct DB calls (should be 0 in frontend apps)
    direct_db=$(check_pattern "$app_dir" "createBrowserClient\|supabase\|createClient")
    
    # Classify based on app name and patterns
    case "$app_name" in
        "marketing")
            if [ "$workbench_patterns" -eq 0 ] && [ "$auth_patterns" -le 2 ]; then
                classification="CANONICAL"
                action="Verify boundary"
            else
                classification="DUPLICATE"
                action="Remove workbench/runtime code"
            fi
            ;;
        "web")
            classification="PROMPT_1"
            action="Do not touch - owned by Prompt 1"
            ;;
        "one-access")
            if [ "$auth_patterns" -gt 0 ]; then
                classification="CANONICAL"
                action="Consolidate auth/activation here"
            else
                classification="KEEP"
                action="Verify identity boundary"
            fi
            ;;
        "one-access-console")
            classification="CANONICAL"
            action="Verify control plane"
            ;;
        "platform")
            classification="CANONICAL"
            action="Verify backend only"
            ;;
        "platform-console")
            classification="CANONICAL"
            action="Verify operator console"
            ;;
        "connector")
            if grep -q "one-access-connector" "$app_dir/package.json"; then
                classification="NEEDS_RENAME"
                action="Rename to @integratewise/connector"
            else
                classification="CANONICAL"
                action="Verify UI boundary"
            fi
            ;;
        "mcp-servers")
            if [ ! -f "$app_dir/package.json" ] && [ -f "$app_dir/wrangler.toml" ]; then
                classification="CANONICAL"
                action="Verify machine-facing only"
            else
                classification="REVIEW"
                action="Check if Workers or Next.js"
            fi
            ;;
        "mobile"|"desktop")
            classification="CANONICAL"
            action="Verify client-only"
            ;;
        "docs")
            if [ "$workbench_patterns" -eq 0 ]; then
                classification="CANONICAL"
                action="Verify documentation-only"
            else
                classification="REVIEW"
                action="Remove runtime code"
            fi
            ;;
        "portfolio")
            # Check if it's executive experience or personal showcase
            if grep -q "executive\|KPI\|cross-workspace\|program\|initiative" "$app_dir" -r --include="*.ts" --include="*.tsx" 2>/dev/null; then
                classification="CANONICAL"
                action="Verify executive experience"
            else
                classification="REVIEW"
                action="Decide: transform or merge into marketing"
            fi
            ;;
        "activation"|"auth")
            classification="DUPLICATE"
            action="Consolidate into apps/one-access"
            ;;
        "workspace")
            classification="LEGACY"
            action="Delete or consolidate into apps/web"
            ;;
        *)
            classification="UNKNOWN"
            action="Review"
            ;;
    esac
    
    # Add direct DB warning
    if [ "$direct_db" -gt 0 ]; then
        action="$action + FIX: Remove direct DB calls"
    fi
    
    echo "| [$app_name]($app_dir) | \`$pkg_name\` | $ts_count | $classification | $action |" >> "$REPORT_FILE"
done

echo "" >> "$REPORT_FILE"
echo "## Detailed App Analysis" >> "$REPORT_FILE"
echo "" >> "$REPORT_FILE"

# Now create detailed analysis for each app
for app_dir in "$APPS_DIR"/*/; do
    [ -d "$app_dir" ] || continue
    
    app_name=$(basename "$app_dir")
    [[ "$app_name" == DEPLOYMENT_PROFILES.md ]] && continue
    [[ "$app_name" == workspace ]] && continue
    
    echo "### \`$app_name\`" >> "$REPORT_FILE"
    echo "" >> "$REPORT_FILE"
    echo "- **Package**: \`$(get_package_name "$app_dir")\`" >> "$REPORT_FILE"
    echo "- **TypeScript Files**: $(count_ts_files "$app_dir")" >> "$REPORT_FILE"
    echo "" >> "$REPORT_FILE"
    
    # Check for various patterns
    echo "**Pattern Analysis:**" >> "$REPORT_FILE"
    echo "" >> "$REPORT_FILE"
    
    patterns=(
        "Workbench:Workbench\|ProjectionHost"
        "Spine:Spine\|spine\|D1\|Neon"
        "Auth:signin\|signup\|Clerk\|NextAuth\|session"
        "Gateway:Gateway\|gateway"
        "DirectDB:createBrowserClient\|supabase\|createClient\|D1Client"
        "Twin:Twin\|twin"
        "Connector:connector\|Connector\|OAuth"
        "MCP:MCP\|mcp"
    )
    
    for pattern in "${patterns[@]}"; do
        pattern_name="${pattern%%:*}"
        pattern_regex="${pattern#*:}"
        count=$(grep -r "$pattern_regex" "$app_dir" --include="*.ts" --include="*.tsx" 2>/dev/null | wc -l)
        echo "- **$pattern_name**: $count occurrences" >> "$REPORT_FILE"
    done
    
    echo "" >> "$REPORT_FILE"
    echo "**File Structure:**" >> "$REPORT_FILE"
    echo "" >> "$REPORT_FILE"
    find "$app_dir" -maxdepth 3 -type f \( -name "*.ts" -o -name "*.tsx" -o -name "*.json" \) | grep -v node_modules | sort | head -20 | sed 's/^/  /' >> "$REPORT_FILE"
    
    if [ $(find "$app_dir" -maxdepth 3 -type f \( -name "*.ts" -o -name "*.tsx" \) | grep -v node_modules | wc -l) -gt 20 ]; then
        echo "  ... (truncated)" >> "$REPORT_FILE"
    fi
    
    echo "" >> "$REPORT_FILE"
done

echo "## Summary Statistics" >> "$REPORT_FILE"
echo "" >> "$REPORT_FILE"
echo "\`\`\`" >> "$REPORT_FILE"
total_apps=$(find "$APPS_DIR" -maxdepth 1 -type d | grep -v "^$APPS_DIR$" | grep -v DEPLOYMENT | wc -l)
echo "Total Apps: $total_apps" >> "$REPORT_FILE"

total_ts=0
for app_dir in "$APPS_DIR"/*/; do
    [ -d "$app_dir" ] || continue
    app_name=$(basename "$app_dir")
    [[ "$app_name" == DEPLOYMENT_PROFILES.md ]] && continue
    ts_count=$(count_ts_files "$app_dir")
    total_ts=$((total_ts + ts_count))
done
echo "Total TypeScript Files: $total_ts" >> "$REPORT_FILE"

# Count canonical vs needs work
canonical_count=$(grep -c "CANONICAL" "$REPORT_FILE")
needs_work=$(grep -c "REVIEW\|DUPLICATE\|LEGACY\|NEEDS_RENAME" "$REPORT_FILE")
echo "Canonical Apps: $canonical_count" >> "$REPORT_FILE"
echo "Apps Needing Work: $needs_work" >> "$REPORT_FILE"
echo "\`\`\`" >> "$REPORT_FILE"

echo "" >> "$REPORT_FILE"
echo "Report generated at: $REPORT_FILE"
chmod +x "$REPORT_FILE"
