# Plan: Docs Completion + Changelog Automation

## Status: AWAITING EXECUTION APPROVAL

Plan mode is blocking file edits. Switch to execution mode to proceed.

---

## Phase 1: Complete Docs Work

### Already Done (this session, before plan mode activated)

- [x] changelogs/index.md — What's New landing page
- [x] changelogs/2026-04-09.md — Initial launch changelog entry
- [x] 8 missing files copied from integratewise-live to internal/
- [x] config.ts — Changelog sidebar section added, Internal removed from nav
- [x] \_sidebar.ts — 8 new pages added (Product +3, GTM +2, Architecture +2, Design +1)
- [x] internal/index.md — Rewritten with correct kebab-case links
- [x] internal/guide.md — Rewritten with sync process documentation
- [x] Empty dirs removed (api, onboarding, public, use-cases)

### Remaining Edits (blocked by plan mode)

#### 1. sync-docs.sh — Add 3 new rename mappings + stop README copy

**File:** `/Users/nirmal/Github/integratewise-docs/scripts/sync-docs.sh`

Add after line 62 (existing Design section), before `# Playbooks`:

```bash
# Product (new — previously missing from sync)
RENAME_MAP["product-catalog-20"]="product-catalog"
RENAME_MAP["spinevault-product-spec"]="spinevault-spec"
RENAME_MAP["product-layers-by-role"]="layers-by-role"
```

Add after `RENAME_MAP["master-marketing-deck"]="marketing-deck"`:

```bash
RENAME_MAP["website-figma-build-spec"]="website-build-spec"
```

Replace lines 144-149 (README copy section) with:

```bash
# NOTE: We do NOT copy README.md as index.md.
# The internal/index.md is maintained separately in integratewise-docs
# because it uses kebab-case links matching the sidebar, while the
# source README.md uses UPPER_CASE links matching the source files.
```

Update the "Next steps" echo at the end to use `pnpm` instead of `npm`.

#### 2. config.ts — Exclude internal pages from sitemap

**File:** `/Users/nirmal/Github/integratewise-docs/docs/.vitepress/config.ts`

Replace:

```ts
sitemap: {
  hostname: "https://docs.integratewise.ai",
},
```

With:

```ts
sitemap: {
  hostname: "https://docs.integratewise.ai",
  transformItems: (items) =>
    items.filter(
      (item) =>
        !item.url.startsWith("internal/") &&
        !item.url.startsWith("changelogs/v0/")
    ),
},
```

#### 3. Build, commit, push integratewise-docs

```bash
pnpm docs:build
git add -A
git commit -m "Complete docs: changelog system, 8 missing internal docs, sidebar fixes, internal nav cleanup"
git push origin main
```

---

## Phase 2: Changelog Automation (GitHub Action)

### File: `.github/workflows/changelog.yml`

**Location:** `/Users/nirmal/Github/integratewise-docs/.github/workflows/changelog.yml`

```yaml
name: Auto-Generate Changelog

on:
  push:
    branches: [main]
    paths-ignore:
      - 'docs/changelogs/**'
      - '.github/workflows/changelog.yml'

permissions:
  contents: write

jobs:
  changelog:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
        with:
          fetch-depth: 2
          token: ${{ secrets.GITHUB_TOKEN }}

      - name: Get changed files
        id: changed
        run: |
          FILES=$(git diff --name-only HEAD~1 HEAD | grep -E '\.md$|\.ts$' | head -50)
          echo "files<<EOF" >> $GITHUB_OUTPUT
          echo "$FILES" >> $GITHUB_OUTPUT
          echo "EOF" >> $GITHUB_OUTPUT
          COUNT=$(echo "$FILES" | grep -c '.' || true)
          echo "count=$COUNT" >> $GITHUB_OUTPUT

      - name: Get commit info
        id: info
        run: |
          echo "date=$(date +%Y-%m-%d)" >> $GITHUB_OUTPUT
          echo "msg=$(git log -1 --pretty=%s)" >> $GITHUB_OUTPUT
          echo "author=$(git log -1 --pretty=%an)" >> $GITHUB_OUTPUT
          echo "hash=$(git log -1 --pretty=%h)" >> $GITHUB_OUTPUT

      - name: Generate changelog entry
        if: steps.changed.outputs.count != '0'
        run: |
          DATE="${{ steps.info.outputs.date }}"
          ENTRY_FILE="docs/changelogs/${DATE}.md"
          COMMIT_MSG="${{ steps.info.outputs.msg }}"
          COMMIT_HASH="${{ steps.info.outputs.hash }}"
          AUTHOR="${{ steps.info.outputs.author }}"

          # Categorize changes
          PUBLIC_DOCS=$(echo "${{ steps.changed.outputs.files }}" | grep -E '^docs/(story|workspace|spine|cognitive|data-flows|knowledge|connectors|who-its-for|reference)/' || true)
          INTERNAL_DOCS=$(echo "${{ steps.changed.outputs.files }}" | grep -E '^docs/internal/' || true)
          CONFIG=$(echo "${{ steps.changed.outputs.files }}" | grep -E '\.(ts|json)$' || true)

          # Build entry
          if [ -f "$ENTRY_FILE" ]; then
            # Append to existing entry for today
            {
              echo ""
              echo "---"
              echo ""
              echo "### ${COMMIT_MSG}"
              echo ""
              echo "*Commit: ${COMMIT_HASH} by ${AUTHOR}*"
            } >> "$ENTRY_FILE"
          else
            # Create new entry
            cat > "$ENTRY_FILE" << HEREDOC
---
title: "${DATE} — Documentation Update"
slug: changelog-${DATE}
summary: Auto-generated changelog for ${DATE}
audience: public
status: published
owner: auto
lastReviewed: ${DATE}
publishEligible: true
tags: [changelog, auto-generated]
---

# ${DATE} — Documentation Update

### ${COMMIT_MSG}

*Commit: ${COMMIT_HASH} by ${AUTHOR}*
HEREDOC
          fi

          # Add changed file details
          if [ -n "$PUBLIC_DOCS" ]; then
            {
              echo ""
              echo "**Public docs changed:**"
              echo "$PUBLIC_DOCS" | while read -r f; do
                [ -n "$f" ] && echo "- \`$f\`"
              done
            } >> "$ENTRY_FILE"
          fi

          if [ -n "$INTERNAL_DOCS" ]; then
            {
              echo ""
              echo "**Internal docs changed:**"
              echo "$INTERNAL_DOCS" | while read -r f; do
                [ -n "$f" ] && echo "- \`$f\`"
              done
            } >> "$ENTRY_FILE"
          fi

          if [ -n "$CONFIG" ]; then
            {
              echo ""
              echo "**Config/infrastructure changed:**"
              echo "$CONFIG" | while read -r f; do
                [ -n "$f" ] && echo "- \`$f\`"
              done
            } >> "$ENTRY_FILE"
          fi

      - name: Update changelog index
        if: steps.changed.outputs.count != '0'
        run: |
          DATE="${{ steps.info.outputs.date }}"
          COMMIT_MSG="${{ steps.info.outputs.msg }}"
          INDEX="docs/changelogs/index.md"
          ENTRY_LINK="- [${DATE} — ${COMMIT_MSG}](/changelogs/${DATE})"

          # Only add if date not already in the index
          if ! grep -q "/changelogs/${DATE}" "$INDEX"; then
            # Insert after "## Entries" line
            sed -i "/^## Entries$/a\\
${ENTRY_LINK}" "$INDEX"
          fi

      - name: Commit changelog
        if: steps.changed.outputs.count != '0'
        run: |
          git config user.name "IntegrateWise Bot"
          git config user.email "bot@integratewise.ai"
          git add docs/changelogs/
          git diff --cached --quiet || git commit -m "docs: auto-generate changelog for $(date +%Y-%m-%d)"
          git push
```

### How It Works

1. Every push to `main` triggers the action
2. Skips if the only changes are in `docs/changelogs/` (prevents infinite loop)
3. Reads the changed `.md` and `.ts` files + commit message
4. Creates (or appends to) a dated changelog entry (`docs/changelogs/YYYY-MM-DD.md`)
5. Categorizes changes: public docs, internal docs, config/infrastructure
6. Updates `docs/changelogs/index.md` with a link to the new entry
7. Auto-commits as "IntegrateWise Bot"

### What Generated Entries Look Like

```markdown
# 2026-04-10 — Documentation Update

### Fix broken links in workspace section

_Commit: abc1234 by nirmal_

**Public docs changed:**

- `docs/workspace/how-it-works.md`
- `docs/workspace/domain-views.md`
```

### Sidebar Auto-Update

The changelog sidebar in config.ts has the static "Changelog" link that points to the index. New daily entries are linked from the index page (auto-updated by the Action), so the sidebar doesn't need per-entry updates.

---

## Execution Order

1. Apply sync-docs.sh edits (3 new rename mappings + stop README copy)
2. Apply config.ts edit (sitemap exclusion)
3. Build integratewise-docs
4. Commit and push integratewise-docs
5. Create .github/workflows/changelog.yml
6. Commit and push (this will trigger the first auto-changelog)
7. Verify the Action runs successfully

---

## Questions Resolved

- **Frontmatter on internal docs**: Cancelled — sync would overwrite it
- **README.md in integratewise-live**: No changes needed — correct for its context
- **Internal docs visibility**: Removed from nav, excluded from sitemap, direct URL only
- **Website spec**: Omitted per user instruction (wrongly pasted)
