# Figma-to-Code Implementation Workflow

## 🎯 The "Perfect UI" Problem You're Solving

Your current UI has 3 competing design systems causing inconsistency. The solution: Figma as the single source of truth.

### Current State (Inconsistent)
```typescript
// Bridge UI: Hardcoded hex + manual px
<div className="bridge-container" style={{ background: '#fdfdfd', padding: '2rem' }}>
  <div className="floating-panel" 
       style={{ 
         background: 'rgba(255, 255, 255, 0.8)', 
         borderRadius: '12px', 
         boxShadow: '0 20px 40px rgba(0, 0, 0, 0.05)' 
       }}>
  </div>
</div>

// Landing: Mixed Tailwind + hex
<button className="bg-blue-600 hover:bg-blue-700" style={{ color: '#ffffff' }}>
  CTA
</button>

// Workspace: CSS variables but inconsistent
.button {
  background: var(--brand-primary); /* #4154a3 */
  color: #ffffff; /* Hardcoded! */
}
```

### Target State (Figma-Driven)
```typescript
// Single source: Figma design tokens
import { IconButton } from '@/components/ui/icon-button';
import { vars } from '@/styles/figma-tokens';

<IconButton 
  variant="primary" 
  size="md"
  icon="arrow-right"
  style={{ 
    background: vars.colors.primary500, // #4154A3 from Figma
    borderRadius: vars.radii.md,         // 8px from Figma
    padding: vars.spacing.md,           // 16px from Figma
  }}
>
  Get Started
</IconButton>
```

## 🚀 Implementation Workflow

### Phase 1: Extract Design Tokens (Today)

```bash
# 1. Find your Figma design system file
# Open Figma → IntegrateWise Design System → copy file key from URL
# URL: figma.com/file/ABC123DEF456/Design-System
# File Key: ABC123DEF456

# 2. Extract tokens
npm run figma:tokens -- ABC123DEF456

# Creates: src/styles/figma-tokens.css
# Auto-generates all colors, spacing, typography from Figma
```

**What this generates:**
```css
/* Auto-generated from Figma - DO NOT EDIT */
:root {
  /* Colors */
  --color-primary-500: #4154A3;    /* Primary/500 */
  --color-primary-600: #364789;    /* Primary/600 */
  --color-accent-500: #EB4379;      /* Accent/500 */
  --color-success-500: #10B981;     /* Success/500 */
  
  /* Spacing */
  --spacing-xs: 4px;   /* xs */
  --spacing-sm: 8px;   /* sm */
  --spacing-md: 16px;  /* md */
  --spacing-lg: 24px;  /* lg */
  --spacing-xl: 32px;  /* xl */
  
  /* Radius */
  --radius-sm: 4px;
  --radius-md: 8px;
  --radius-lg: 12px;
  --radius-xl: 16px;
}
```

### Phase 2: Map Components to Figma (Tomorrow)

For each component:

1. Find in Figma
```bash
# Example: Find Button component
node scripts/find-figma-component.js Button
# Returns: Node ID 123:456, file key ABC123
```

2. Generate Code
```bash
# Generate React component from Figma
node scripts/generate-component-from-figma.js 123:456 Button

# Creates: src/components/ui/button.tsx
# Auto-extracts all styles
```

3. Review & Refine
```typescript
// Generated component (starting point)
export const Button = ({ variant, size }) => {
  // Props extracted from Figma variants
};
```

### Phase 3: Replace Old Components (This Week)

**Audit existing components:**
```bash
# Find all button implementations
find apps/web/src -name "*.tsx" -exec grep -l "button\|Button" {} \;

# Expected duplicates to consolidate
```

**Consolidate to single source:**
```bash
# Delete duplicates, keep one true implementation
rm apps/web/src/components/landing/ui/Button.tsx
rm apps/web/src/components/ButtonFromFigma.tsx

# Update imports to use canonical component
```

## 📐 Practical Example: Fix Button Component

### Step 1: Test MCP Connection (1 min)

```bash
curl https://integratewise-mcp-connector.connect-a1b.workers.dev/test/figma

# Should return:
# {"success":true,"message":"Connected as @your-handle"}
```

### Step 2: Create Updated Button Component

**File:** `apps/web/src/components/ui/button-v2.tsx`

```typescript
import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

// Figma-driven button variants
const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap font-medium transition-all disabled:pointer-events-none disabled:opacity-50 outline-none focus-visible:ring-[3px]",
  {
    variants: {
      variant: {
        // From Figma: Button/Primary
        primary: [
          "bg-[var(--color-primary-500)] text-white",
          "hover:bg-[var(--color-primary-600)]",
          "focus-visible:ring-[var(--color-primary-500)]/[0.2]",
        ].join(" "),
        
        // From Figma: Button/Secondary
        secondary: [
          "bg-[var(--color-gray-200)] text-[var(--color-gray-900)]",
          "hover:bg-[var(--color-gray-300)]",
          "focus-visible:ring-[var(--color-gray-500)]/[0.2]",
        ].join(" "),
        
        // From Figma: Button/Outline
        outline: [
          "border border-[var(--color-gray-300)] bg-transparent",
          "hover:bg-[var(--color-gray-50)]",
          "focus-visible:ring-[var(--color-gray-500)]/[0.2]",
        ].join(" "),
        
        // From Figma: Button/Ghost
        ghost: [
          "bg-transparent hover:bg-[var(--color-gray-100)]",
          "focus-visible:ring-[var(--color-gray-500)]/[0.2]",
        ].join(" "),
      },
      size: {
        // From Figma: Button/Sizes/Small
        sm: "h-9 rounded-md px-3 text-sm",
        
        // From Figma: Button/Sizes/Medium (default)
        md: "h-11 rounded-xl px-4 text-sm",
        
        // From Figma: Button/Sizes/Large
        lg: "h-12 rounded-xl px-6 text-base",
        
        // From Figma: Button/Sizes/Icon
        icon: "h-11 w-11 rounded-xl",
      },
    },
    defaultVariants: {
      variant: "primary",
      size: "md",
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    
    return (
      <Comp
        ref={ref}
        className={cn(buttonVariants({ variant, size, className }))}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";

export { Button, buttonVariants };
```

### Step 3: Test New Button

```bash
# Start dev server
cd apps/web && npm run dev

# Open Storybook or create test page
```

```typescript
// Test all variants
<Button variant="primary" size="md">Primary</Button>
<Button variant="secondary" size="md">Secondary</Button>
<Button variant="outline" size="md">Outline</Button>
<Button variant="ghost" size="md">Ghost</Button>
```

**Visual check:**
- ✅ Colors match Figma exactly (#4154A3)
- ✅ Border radius matches Figma (8px for md)
- ✅ Padding matches Figma (12px 16px)
- ✅ Typography matches Figma (Inter, 14px, 500)

### Step 4: Replace Old with New

```bash
# Backup old button
cd apps/web/src/components/ui
mv button.tsx button.tsx.backup
cp button-v2.tsx button.tsx
rm button-v2.tsx

# Find and replace imports across the app
# (Most should already import from @/components/ui/button)
```

## 🎨 Visual Regression Testing

Install Chromatic to catch visual differences:

```bash
# Install
cd apps/web
npm install --save-dev chromatic storybook@latest

# Add to package.json
"scripts": {
  "chromatic": "chromatic --project-token=YOUR_TOKEN"
}

# Run visual tests
npm run figma:tokens -- ABC123 && npm run chromatic
```

## 🎯 Your Action Plan (Next 30 minutes)

1. ✅ **Figma MCP is ACTIVE**
2. ✅ **JWT security fixed**
3. ⏳ **Extract design tokens NOW:**
   ```bash
   cd /Users/nirmal/Github/integratewise-live/apps/web
   npm run figma:tokens -- YOUR_FIGMA_FILE_KEY
   ```
4. ⏳ **Test new button:**
   ```bash
   cd apps/web
   npm run dev
   # Open http://localhost:5173 and test button variants
   ```
5. ⏳ **If button looks perfect** - replace all old buttons

**Don't know your Figma file key?** Open your design file in Figma, copy the key from URL:
- URL: `figma.com/file/ABC123DEF456/Design-System`
- File Key: `ABC123DEF456`

---

**This is "make implementation" - making Figma designs real in code with pixel perfection.** No more guesswork. No more inconsistencies. Just Figma-to-code automation.