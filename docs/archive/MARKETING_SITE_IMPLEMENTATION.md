# Marketing Site Implementation

**Status:** ✅ Complete  
**Location:** `apps/technical_marketing/` (technical marketing; not public integratewise.ai)  
**Domain:** Not `integratewise.ai`. This app is **technical marketing** only; the public site stays the separate marketing repo.

---

## 🎯 What Was Implemented

Based on the content provided and the Relume Figma Kit reference, a complete marketing site was built with the following sections:

### Sections (10 Components)

| # | Component | Description |
|---|-----------|-------------|
| 1 | **Navbar** | Fixed navigation with mobile menu, logo, nav links, CTAs |
| 2 | **Hero** | Main hero with headline, subheadline, CTAs, trust indicators |
| 3 | **TruthSection** | Spine truth layer explanation with visual |
| 4 | **IntelligenceSection** | AI reasoning capabilities with stats |
| 5 | **LearningSection** | Organizational memory with 3 benefit cards |
| 6 | **CapabilitiesSection** | 3 capability cards + "No more..." statements + CTA |
| 7 | **TestimonialsSection** | 3 customer testimonials with quotes |
| 8 | **FAQSection** | 5 accordion FAQs with contact CTA |
| 9 | **CTASection** | Final call-to-action section |
| 10 | **Footer** | 7-column footer with newsletter + legal |

### Pages (7 Routes)

- `/` - Home (all sections)
- `/features` - Features page (placeholder)
- `/solutions` - Solutions page (placeholder)
- `/pricing` - Pricing page (placeholder)
- `/about` - About page (placeholder)
- `/demo` - Demo booking page (placeholder)
- `/contact` - Contact page (placeholder)

---

## 🏗️ Tech Stack

- **Framework:** React 18 + TypeScript
- **Router:** React Router v7
- **Styling:** Tailwind CSS 3.4
- **Icons:** Lucide React
- **Build:** Vite 6

---

## 📁 File Structure

```
apps/technical_marketing/
├── index.html
├── package.json
├── vite.config.ts
├── tailwind.config.js
├── tsconfig.json
├── postcss.config.js
└── src/
    ├── main.tsx
    ├── App.tsx
    ├── index.css
    ├── pages/
    │   ├── Home.tsx
    │   ├── Features.tsx
    │   ├── Solutions.tsx
    │   ├── Pricing.tsx
    │   ├── About.tsx
    │   ├── Demo.tsx
    │   └── Contact.tsx
    └── sections/
        ├── Navbar.tsx
        ├── Hero.tsx
        ├── TruthSection.tsx
        ├── IntelligenceSection.tsx
        ├── LearningSection.tsx
        ├── CapabilitiesSection.tsx
        ├── TestimonialsSection.tsx
        ├── FAQSection.tsx
        ├── CTASection.tsx
        └── Footer.tsx
```

---

## 🚀 Commands

```bash
cd apps/technical_marketing

# Development
pnpm dev

# Build
pnpm run build

# Preview
pnpm preview
```

---

## 🎨 Design System

### Colors
- Primary: `#4154A3` (indigo)
- Background: `#0C1222` (dark navy)
- Text: White with 70-80% opacity for body
- Accents: Green, Purple, Blue for sections

### Typography
- Font: Inter (Google Fonts)
- Headings: Bold, tight line-height
- Body: Regular, relaxed line-height

### Components
- `.btn-primary` - Indigo background, white text
- `.btn-secondary` - Transparent with border
- `.section-container` - Responsive padding
- `.heading-1/2/3` - Typography scale

---

## ✅ Build Status

```
✓ TypeScript compilation successful
✓ Vite build completed
✓ Output: dist/ (218 kB JS, 18 kB CSS)
```

---

## 📝 Next Steps

1. **Deploy (optional, non-consumer)**
   - Use a dedicated hostname or internal Pages project (e.g. preview/staging), not the public `integratewise.ai` root.
   - Build output: `apps/technical_marketing/dist/`

2. **Add Analytics**
   - Google Analytics or Segment
   - Track page views and conversions

3. **SEO Optimization**
   - Add meta tags
   - Generate sitemap
   - Add structured data

4. **Content Updates**
   - Replace placeholder pages with real content
   - Add images and illustrations
   - Update testimonials with real quotes

5. **Integration with App**
   - Auth flow from marketing → landing → app
   - Shared auth state
   - Consistent branding
