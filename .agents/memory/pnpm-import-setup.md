---
name: Installing the imported monorepo
description: Keep dependency setup scoped to the nested source workspace instead of the Replit scaffold.
---

The original SpineWorkspace monorepo is nested under `.migration-backup` in this Replit scaffold. Running pnpm with a `--dir` target from the scaffold root can still trigger package-manager synchronization against the scaffold workspace and rewrite its lock/config files.

**Why:** The imported repo and Replit scaffold have separate workspace roots and package-manager settings; mixing them creates unrelated lockfile changes.

**How to apply:** Change into `.migration-backup` before running install, Turbo, or package scripts. Verify the scaffold’s root lockfile and workspace config stay unchanged.

For isolated worktrees, reuse the imported workspace's existing pnpm store with an explicit `--store-dir` and install only the packages being verified.

**Why:** A fresh all-workspace install attempted to download unrelated dependencies that the package firewall rejected, although the existing import already had a usable local store. Do not bypass the firewall.

**How to apply:** Start with a filtered frozen offline install against the existing store; fetch only genuinely missing, approved dependency updates.
