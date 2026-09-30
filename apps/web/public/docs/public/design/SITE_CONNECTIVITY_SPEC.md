# SpineWorkspace — Site Connectivity Spec

> How all surfaces link to each other. One ecosystem, consistent navigation.

---

## The Five Surfaces

| Surface        | URL                          | Repo               | Purpose                                                                 |
| -------------- | ---------------------------- | ------------------ | ----------------------------------------------------------------------- |
| Marketing Site | `spineworkspace.com`           | spineworkspace-lg   | Public website — hero, solutions, pricing, CTAs                         |
| Public Docs    | `docs.spineworkspace.com`      | spineworkspace-docs | Product documentation — story, workspace, spine, connectors, reference  |
| Internal Docs  | `int-docs.spineworkspace.com`  | spineworkspace-docs | Team docs — product, GTM, architecture, operations, playbooks, runbooks |
| Changelog      | `changelog.spineworkspace.com` | spineworkspace-docs | Product updates, release notes, version history                         |
| App            | `app.spineworkspace.com`       | spineworkspace-live | The product — workspace, Twin, connectors, L2 overlay                   |

---

## Cross-Linking Map

### From Marketing Site (spineworkspace.com)

| Link Location                             | Links To                | URL                                                                  |
| ----------------------------------------- | ----------------------- | -------------------------------------------------------------------- |
| Header nav → "Docs"                       | Public Docs home        | `docs.spineworkspace.com`                                              |
| Header nav → "Changelog"                  | Changelog home          | `changelog.spineworkspace.com`                                         |
| Header nav → "Book a Demo"                | Contact page            | `spineworkspace.com/contact?intent=demo`                               |
| Footer → Documentation                    | Public Docs home        | `docs.spineworkspace.com`                                              |
| Footer → API Reference                    | Docs reference section  | `docs.spineworkspace.com/reference/depth-matrix`                       |
| Footer → Changelog                        | Changelog home          | `changelog.spineworkspace.com`                                         |
| Footer → Blog                             | Blog page               | `spineworkspace.com/blog`                                              |
| Pricing → "Book a Demo"                   | Contact page            | `spineworkspace.com/contact?intent=pricing`                            |
| Any "Sign in" / "Go to app"               | App login               | `app.spineworkspace.com`                                               |
| Platform page → deep links                | Relevant docs pages     | `docs.spineworkspace.com/spine/*`, `docs.spineworkspace.com/workspace/*` |
| Integrations page → "How connectors work" | Docs connectors section | `docs.spineworkspace.com/connectors/how-connectors-work`               |

### From Public Docs (docs.spineworkspace.com)

| Link Location                      | Links To                    | URL                                    |
| ---------------------------------- | --------------------------- | -------------------------------------- |
| Top nav → "SpineWorkspace"          | Marketing site home         | `spineworkspace.com`                     |
| Top nav → "What's New"             | Changelog home              | `changelog.spineworkspace.com`           |
| Any "Book a Demo" CTA              | Marketing contact page      | `spineworkspace.com/contact?intent=demo` |
| Any "Try it" / "Get started"       | Marketing contact page      | `spineworkspace.com/contact`             |
| Footer → main site link            | Marketing site home         | `spineworkspace.com`                     |
| Connectors overview → full catalog | Marketing integrations page | `spineworkspace.com/integrations`        |
| "Request a Connector"              | Marketing contact page      | `spineworkspace.com/contact`             |

### From Internal Docs (int-docs.spineworkspace.com)

| Link Location                            | Links To                  | URL                          |
| ---------------------------------------- | ------------------------- | ---------------------------- |
| Top nav → "Public Docs"                  | Public Docs home          | `docs.spineworkspace.com`      |
| Top nav → "Marketing Site"               | Marketing site home       | `spineworkspace.com`           |
| Top nav → "App"                          | App                       | `app.spineworkspace.com`       |
| Top nav → "Changelog"                    | Changelog home            | `changelog.spineworkspace.com` |
| Any architecture doc → public equivalent | Relevant public docs page | `docs.spineworkspace.com/*`    |

### From Changelog (changelog.spineworkspace.com)

| Link Location              | Links To               | URL                        |
| -------------------------- | ---------------------- | -------------------------- |
| Top nav → "Docs"           | Public Docs home       | `docs.spineworkspace.com`    |
| Top nav → "SpineWorkspace"  | Marketing site home    | `spineworkspace.com`         |
| Any feature mention → docs | Relevant docs page     | `docs.spineworkspace.com/*`  |
| Any "Try it" CTA           | Marketing contact page | `spineworkspace.com/contact` |

### From App (app.spineworkspace.com)

| Link Location               | Links To            | URL                                            |
| --------------------------- | ------------------- | ---------------------------------------------- |
| Help menu → "Documentation" | Public Docs home    | `docs.spineworkspace.com`                        |
| Help menu → "What's New"    | Changelog home      | `changelog.spineworkspace.com`                   |
| Footer → "Back to Site"     | Marketing site home | `spineworkspace.com`                             |
| Settings → "API Reference"  | Docs reference      | `docs.spineworkspace.com/reference/depth-matrix` |
| Onboarding → "Learn more"   | Relevant docs page  | `docs.spineworkspace.com/workspace/how-it-works` |

---

## Shared Navigation Bar

All public-facing surfaces (marketing, docs, changelog) should have a consistent top-level awareness of each other. Not a shared header component (they're different repos/frameworks), but consistent link placement:

**Marketing site header:**

```
Logo    Solutions    Platform    Pricing    Docs↗    Changelog↗    [Sign in]    [Book a Demo]
```

**Docs site header (already in VitePress config):**

```
Logo    The Story    Workspace    Spine    Connectors    What's New↗    SpineWorkspace↗
```

Update "What's New" link from `spineworkspace-changelog.web.app` to `changelog.spineworkspace.com`.

**Changelog header:**

```
Logo    Changelog    Docs↗    SpineWorkspace↗
```

**Internal docs header:**

```
Logo    [Internal sections]    Public Docs↗    App↗    Marketing↗
```

The `↗` indicates an external link (opens in same tab, different subdomain).

---

## URL Updates Needed

### spineworkspace-docs repo (VitePress config)

In `docs/.vitepress/config.ts`, update:

```typescript
// Current:
{ text: "What's New", link: "/changelogs/" }

// Change to (if changelog is a separate subdomain):
{ text: "What's New", link: "https://changelog.spineworkspace.com" }
```

And in the nav:

```typescript
// Current:
{ text: "SpineWorkspace", link: "https://spineworkspace.com" }

// Keep as-is — this is correct
```

### spineworkspace-lg repo (marketing site)

In `components/header.tsx`, add:

```
Docs → https://docs.spineworkspace.com
Changelog → https://changelog.spineworkspace.com
```

In `components/footer.tsx`, update:

```
Documentation → https://docs.spineworkspace.com
Changelog → https://changelog.spineworkspace.com
API Reference → https://docs.spineworkspace.com/reference/depth-matrix
```

### spineworkspace-live repo (app)

In the app's help menu or settings, add:

```
Documentation → https://docs.spineworkspace.com
What's New → https://changelog.spineworkspace.com
```

---

## Consistent Branding Across Surfaces

| Element       | Marketing Site         | Public Docs                                            | Internal Docs          | Changelog              | App                           |
| ------------- | ---------------------- | ------------------------------------------------------ | ---------------------- | ---------------------- | ----------------------------- |
| Logo          | SpineWorkspace wordmark | SpineWorkspace wordmark                                 | SpineWorkspace wordmark | SpineWorkspace wordmark | SpineWorkspace logo + wordmark |
| Primary color | Emerald `#1BA784`      | VitePress default (blue) — consider theming to emerald | Same as docs           | Same as docs           | Navy `#4154A3`                |
| Font          | Inter                  | VitePress default (Inter if configured)                | Same as docs           | Same as docs           | Inter                         |
| Footer        | Full 4-column          | VitePress default                                      | VitePress default      | VitePress default      | Minimal                       |

**Recommendation:** Theme the VitePress sites to use emerald green (`#1BA784`) as the primary color to match the marketing site. This creates visual continuity when a visitor clicks from the marketing site to docs. The app stays navy blue — that's the working environment, different context.

To theme VitePress, add to `docs/.vitepress/theme/custom.css`:

```css
:root {
  --vp-c-brand-1: #1ba784;
  --vp-c-brand-2: #34d399;
  --vp-c-brand-3: #6ee7b7;
}
```

---

## SEO and Meta

Each surface should have proper meta tags that reference the others:

**Marketing site:**

```html
<link rel="alternate" href="https://docs.spineworkspace.com" title="Documentation" />
<link rel="alternate" href="https://changelog.spineworkspace.com" title="Changelog" />
```

**Docs site:**

```html
<meta property="og:site_name" content="SpineWorkspace Docs" />
<link rel="canonical" href="https://docs.spineworkspace.com/..." />
```

**Changelog:**

```html
<meta property="og:site_name" content="SpineWorkspace Changelog" />
```

---

_Five surfaces. One ecosystem. Every link goes somewhere real. Every visitor can find their way from any surface to any other._
