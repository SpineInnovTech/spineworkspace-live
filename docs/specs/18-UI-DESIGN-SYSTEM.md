# 18: UI & Design System

**Status**: Foundational | **Last Updated**: July 5, 2026

---

## Overview

The IntegrateWise UI is built on **unified design language**, **component library**, and **responsive layouts**. All surfaces (Workbench, Chat, Reports) share this foundation.

---

## 1. Responsibilities

The UI subsystem owns:

- **Design Tokens**: Colors, typography, spacing, shadows
- **Component Library**: 50+ reusable components
- **Layouts**: Page templates, responsive grid
- **Accessibility**: WCAG 2.1 AA compliance
- **Theme System**: Light/dark mode support
- **Brand Identity**: Logo, iconography, guidelines

---

## 2. Design Tokens

```css
:root {
  /* Colors */
  --color-primary: #10a37f;      /* IntegrateWise green */
  --color-primary-dark: #087d5e;
  --color-primary-light: #40e0b9;
  
  --color-neutral-50: #f9f9f9;
  --color-neutral-100: #f3f3f3;
  --color-neutral-200: #e8e8e8;
  --color-neutral-500: #a0a0a0;
  --color-neutral-900: #1a1a1a;
  
  --color-success: #10a37f;
  --color-warning: #fbbf24;
  --color-error: #ef4444;
  --color-info: #3b82f6;
  
  /* Typography */
  --font-family-sans: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto;
  --font-size-xs: 12px;
  --font-size-sm: 14px;
  --font-size-base: 16px;
  --font-size-lg: 18px;
  --font-size-xl: 20px;
  --font-size-2xl: 24px;
  
  /* Spacing */
  --spacing-xs: 4px;
  --spacing-sm: 8px;
  --spacing-md: 16px;
  --spacing-lg: 24px;
  --spacing-xl: 32px;
  
  /* Shadow */
  --shadow-sm: 0 1px 2px rgba(0, 0, 0, 0.05);
  --shadow-md: 0 4px 6px rgba(0, 0, 0, 0.1);
  --shadow-lg: 0 10px 15px rgba(0, 0, 0, 0.1);
}
```

---

## 3. Component Library

### Core Components (30+)

- **Inputs**: Text input, email, password, phone, number, checkbox, radio, toggle, select, multi-select, date picker, time picker, file upload
- **Buttons**: Primary, secondary, tertiary, icon button, button group
- **Lists**: Table, grid, card grid, timeline, breadcrumbs
- **Feedback**: Alert, badge, progress bar, loading spinner, toast, modal, popover, tooltip
- **Navigation**: Sidebar, tab bar, navbar, pagination
- **Forms**: Form container, field, label, help text, error message, validation
- **Media**: Avatar, image, carousel, icon
- **Layouts**: Container, grid, flex, card, panel, header, footer

### Example: Entity Card Component
```tsx
import React from 'react'
import { EntityCard } from '@integratewise/ui'

export default function ContactCard({ entityId }) {
  return (
    <EntityCard
      entityId={entityId}
      type="Contact"
      actions={[
        { label: 'Edit', onClick: handleEdit },
        { label: 'Delete', onClick: handleDelete }
      ]}
      headerFields={['name', 'email']}
      detailFields={['phone', 'company', 'role']}
      onSelect={handleSelect}
    />
  )
}
```

---

## 4. Product Surfaces

### Workbench
**All workspace operations in one unified interface**

```
┌─────────────────────────────────────────────┐
│ Header (Logo, Search, Settings)             │
├──────────┬──────────────────────────────────┤
│ Sidebar  │ Canvas (Entity view, Timeline)   │
│          ├──────────────────────────────────┤
│ Nav      │ Inspector (Fields, Related)      │
│          ├──────────────────────────────────┤
│          │ Actions (Capabilities, Chat)     │
└──────────┴──────────────────────────────────┘
```

Layout:
- Left sidebar: Navigation (Entities, Signals, Workflows, Settings)
- Center canvas: Primary workspace (entity editor, timeline, charts)
- Right inspector: Details, relationships, actions
- Chat: Twin input/output in corner overlay

### Chat Surface
```
┌─────────────────────────────────────────┐
│ Conversation History                    │
│ ┌─────────────────────────────────────┐ │
│ │ User: "Close deal with 20% discount"│ │
│ │ Twin: [action proposal + approval]  │ │
│ │ User: Approves                      │ │
│ │ Twin: [execution log]               │ │
│ └─────────────────────────────────────┘ │
│ ┌─────────────────────────────────────┐ │
│ │ [Message input box] [Send] [+menu] │ │
│ └─────────────────────────────────────┘ │
└─────────────────────────────────────────┘
```

### Reports & Analytics
```
┌──────────────────────────────────────┐
│ Dashboard: Sales Performance         │
│ [Filter: Date, Owner, Stage] [...]   │
├──────────────────────────────────────┤
│ [Pipeline Chart] [Win Rate] [Forecast]
│ [Deals Table]                        │
│ [Timeline Chart]                     │
└──────────────────────────────────────┘
```

---

## 5. Color Palette (Light Mode)

| Name | Hex | Usage |
|---|---|---|
| Primary | #10a37f | Buttons, links, accents |
| Primary Dark | #087d5e | Button hover, focus |
| Primary Light | #40e0b9 | Backgrounds, highlights |
| Neutral 50 | #f9f9f9 | Page background |
| Neutral 100 | #f3f3f3 | Sidebar, card background |
| Neutral 200 | #e8e8e8 | Borders, dividers |
| Neutral 500 | #a0a0a0 | Disabled text, placeholder |
| Neutral 900 | #1a1a1a | Body text |
| Success | #10a37f | Checkmarks, success alerts |
| Warning | #fbbf24 | Cautions, pending states |
| Error | #ef4444 | Errors, destructive actions |
| Info | #3b82f6 | Info messages |

---

## 6. Typography

### Heading Hierarchy
- **H1**: 24px, bold, used for page titles
- **H2**: 20px, bold, used for section headings
- **H3**: 18px, semibold, used for subsections
- **Body**: 16px, regular, primary text
- **Small**: 14px, regular, secondary text
- **Tiny**: 12px, regular, captions, metadata

---

## 7. Responsive Breakpoints

```css
/* Mobile First */
@media (min-width: 640px) {  /* sm */  }
@media (min-width: 768px) {  /* md */  }
@media (min-width: 1024px) { /* lg */  }
@media (min-width: 1280px) { /* xl */  }
```

Sidebar behavior:
- **Mobile (<768px)**: Hidden, hamburger menu toggle
- **Tablet/Desktop (≥768px)**: Always visible, collapsible

---

## 8. Accessibility (WCAG 2.1 AA)

- **Keyboard Navigation**: Tab through all interactive elements
- **Screen Reader**: ARIA labels on icons, form inputs
- **Color Contrast**: 4.5:1 for text, 3:1 for UI elements
- **Focus Indicators**: Visible focus ring on all interactive elements
- **Semantic HTML**: `<button>`, `<nav>`, `<main>`, `<form>`

Example:
```tsx
<button
  aria-label="Close dialog"
  aria-pressed={isOpen}
  className="focus:ring-2 focus:ring-primary"
>
  ✕
</button>
```

---

## 9. Dark Mode

Design tokens updated:
```css
@media (prefers-color-scheme: dark) {
  --color-neutral-50: #1a1a1a;
  --color-neutral-900: #f9f9f9;
  --color-primary: #40e0b9;  /* lighter in dark mode */
  --shadow-md: 0 4px 6px rgba(0, 0, 0, 0.3);
}
```

---

## 10. Motion & Animations

- **Page transitions**: 200ms fade-in
- **Button hover**: 150ms color transition
- **Modal open**: 200ms scale + fade
- **Loading spinner**: Infinite 2s rotation
- **Toast notification**: 300ms slide-in, 200ms slide-out

---

## 11. Component Storybook

```bash
npm run storybook
# Opens http://localhost:6006 with interactive component library
# Each component has examples, props, and usage guidelines
```

---

## Cross-References

- **[Workspace Runtime](03-WORKSPACE-RUNTIME.md)**: UI runtime context
- **[Projection Engine](04-PROJECTION-ENGINE.md)**: UI data pipeline
