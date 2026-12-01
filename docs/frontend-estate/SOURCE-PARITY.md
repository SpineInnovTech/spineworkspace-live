# SOURCE-PARITY.md

**Status:** placeholder — maintained from Figma Make at end of each phase (§10.0).

This file is **not** generated inside `spineworkspace-live`. The Make project agent must:

1. Stop editing when a phase completes.
2. Record the Make project version / publish id.
3. Emit one row per file under `src/apps/*` and shared packages with **sha256** for binaries.
4. Push the complete tree to `chore/frontend-estate-source-parity` on `NirmalPrinceJ/Platform-ui-wireframe`.

**Repo agent verification (when Make supplies a bundle):**

| Check | Owner |
|---|---|
| Every path in Make inventory appears in export tarball | repo agent |
| sha256 matches for PNG and binary assets | repo agent |
| No `payload` / `@payloadcms/*` imports in app modules | repo agent |
| `EXPORT-MAP.md` destination paths exist or are created in target PR | repo agent |

**Last verified parity:** none (P0 canonical inventory only; Make bundle not ingested on this run).