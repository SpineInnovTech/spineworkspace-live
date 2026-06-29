# Customer Zero Dashboard — Component Visual Guide

## Dashboard Layout Overview

```
┌─────────────────────────────────────────────────────────────┐
│  Workspace Dashboard                   Last updated: 2:34 PM │
├─────────────────────────────────────────────────────────────┤
│                                                               │
│  KEY METRICS                                                  │
│  ┌──────────┬──────────┬──────────┬──────────┐               │
│  │ Revenue  │ Clients  │  Tasks   │  Health  │               │
│  │ ₹12.5L   │   24     │    8     │   82%    │               │
│  └──────────┴──────────┴──────────┴──────────┘               │
│                                                               │
│  WORKSPACE HEALTH                                             │
│  ┌──────────────────────────┬──────────────────────┐          │
│  │ Health Score: 82/100 ✓   │ AI Insights:        │          │
│  │ Status: Excellent        │ • Renewal risk up   │          │
│  │ ████████░░░░ 82%         │ • Pipeline strong   │          │
│  │                          │ • Team engaged      │          │
│  └──────────────────────────┴──────────────────────┘          │
│                                                               │
│  ENGAGEMENT                                                   │
│  ┌────────────────────┬──────────────────────────────────┐   │
│  │ TASKS (8 pending)  │ RECENT ACTIVITY                 │   │
│  │ ☑ Proposal review  │ ✉ Email sent to Acme Corp     │   │
│  │  └─ High, Today    │   2 min ago                    │   │
│  │ ☐ Demo call        │ 📄 Contract uploaded          │   │
│  │  └─ Medium, Fri    │   5 min ago                    │   │
│  │ ☐ Follow-up        │ 📅 Meeting scheduled          │   │
│  │  └─ Low, Next week │   12 min ago                   │   │
│  │ ☐ Report due       │ ✓ Deal closed                 │   │
│  │  └─ High, Today    │   1 hour ago                   │   │
│  └────────────────────┴──────────────────────────────────┘   │
│                                                               │
└─────────────────────────────────────────────────────────────┘
```

---

## Component Breakdown

### 1. KPI Cards

**Design:**
- 4-column grid (responsive: 2-col mobile, 1-col tablet, 4-col desktop)
- Gradient accent in top-right corner
- Icon badge in top-right with primary color
- Large value display (text-2xl)
- Status indicator ("On track")

**Colors:**
```
Background:     var(--card)               [white]
Border:         var(--border) / 50%       [light gray]
Title:          var(--muted-foreground)   [gray]
Value:          var(--foreground)         [dark blue]
Status:         var(--success)            [green]
Accent:         var(--primary) / 5%       [blue, very faint]
Icon Badge BG:  var(--primary) / 10%      [blue, light]
```

**Example KPI Card:**
```
┌─────────────────────────┐
│    Total Revenue    ◊   │  ◊ = Blue icon badge
│  ₹12.5L              │
│  ↑ On track          │
└─────────────────────────┘
```

---

### 2. Health Card

**Design:**
- Two-column layout (health on left, indicator on right)
- Large score display (text-4xl)
- Color-coded status (Excellent/Good/Needs Attention)
- Circular indicator with icon
- Progress bar at bottom (animated on load)
- Gradient background

**Colors:**
```
Health Score >= 80:  var(--success)         [green]
Health Score >= 60:  var(--warning)         [amber]
Health Score < 60:   var(--destructive)     [red]
Progress Bar:        Dynamic color match
Border:              Semantic health color
Background Accent:   var(--primary) / 5%    [blue, very faint]
```

**Example Health Card:**
```
┌──────────────────────────────────────────┐
│ WORKSPACE HEALTH         ✓ (icon)        │
│ 82/100                                   │
│ Status: Excellent                        │
│ ████████░░░░ 82% progress                │
└──────────────────────────────────────────┘
```

---

### 3. Insights Card

**Design:**
- Bulleted list of insights
- Color-coded dots per insight type
- Description text optional
- Animated hover (dot scales up)
- Max 4 insights displayed
- Gradient accent background

**Colors:**
```
Risk Insight:         var(--destructive)   [red]
Trend Insight:        var(--primary)       [blue]
Opportunity Insight:  var(--success)       [green]
Metric Insight:       var(--accent)        [pink/accent]
```

**Example Insights Card:**
```
┌──────────────────────────────────────┐
│ AI INSIGHTS                          │
│ • Renewal risk up 12% this quarter   │
│ • Pipeline strength: +8% MoM         │
│ • Customer engagement down           │
│ • Q3 forecast updated                │
└──────────────────────────────────────┘
```

---

### 4. Tasks Card

**Design:**
- Task list with checkbox (read-only)
- Priority badge (high/medium/low)
- Due date display (Today/Tomorrow/Relative)
- Completed tasks fade (opacity-60)
- "Add task" button (top-right)
- Task count in header
- Max 5 tasks shown

**Colors:**
```
High Priority Badge:   var(--destructive) / 10% background
Medium Priority Badge: var(--warning) / 10% background
Low Priority Badge:    var(--success) / 10% background
Completed Task Row:    var(--success) / 5% background
Hover Row:             var(--muted) / 80%
```

**Example Tasks Card:**
```
┌─────────────────────────────────────┐
│ ✓ TASKS        8 pending      [+]   │
│ □ Proposal review                   │
│   High  •  Today                    │
│ □ Demo call preparation             │
│   Medium  •  Friday                 │
│ ☑ Follow-up email                   │
│   Low  •  Next week                 │
│ □ Monthly review                    │
│   High  •  Today                    │
└─────────────────────────────────────┘
```

---

### 5. Activity Card

**Design:**
- Activity timeline
- Icon badge per activity type (task/email/document/event/file)
- Action + entity name
- Entity type label
- Relative time display
- Hover animations
- Max 6 activities shown

**Colors:**
```
Task Activity:     var(--success) / 10%      [green]
Email Activity:    var(--primary) / 10%      [blue]
Document Activity: var(--warning) / 10%      [amber]
Event Activity:    var(--primary) / 10%      [blue]
File Activity:     var(--accent) / 10%       [purple]
```

**Example Activity Card:**
```
┌──────────────────────────────────────────┐
│ ⏱ RECENT ACTIVITY        Latest actions  │
│ [✉] Sent email to Acme Inc            │
│     Email  •  2 minutes ago            │
│ [📄] Document uploaded                 │
│     Document  •  5 minutes ago         │
│ [📅] Meeting scheduled                 │
│     Event  •  12 minutes ago           │
│ [✓] Deal closed                        │
│     Task  •  1 hour ago                │
│ [💾] File saved to drive               │
│     File  •  Yesterday                 │
└──────────────────────────────────────────┘
```

---

## Responsive Behavior

### Mobile (< 768px)
```
┌─────────┐
│ KPI #1  │
├─────────┤
│ KPI #2  │
├─────────┤
│ KPI #3  │
├─────────┤
│ KPI #4  │
├─────────┤
│ Health  │
├─────────┤
│Insights │
├─────────┤
│ Tasks   │
├─────────┤
│Activity │
└─────────┘
```

### Tablet (768px - 1024px)
```
┌─────────────────┐
│ KPI #1  │ KPI #2│
├─────────────────┤
│ KPI #3  │ KPI #4│
├─────────────────┤
│ Health  │Insights
├─────────────────┤
│ Tasks │ Activity│
└─────────────────┘
```

### Desktop (> 1024px)
```
┌──────────────────────────────────┐
│ KPI #1 │ KPI #2 │ KPI #3 │ KPI #4│
├──────────────────────────────────┤
│ Health              │ Insights   │
├──────────────────────────────────┤
│ Tasks    │      Activity          │
└──────────────────────────────────┘
```

---

## Color Palette Reference

```
Primary:           #2563eb (Blue)
Success:           #10b981 (Green)
Warning:           #f59e0b (Amber)
Destructive:       #ef4444 (Red)
Accent:            #f54476 (Pink)

Background:        #ffffff (White)
Foreground:        #0f172a (Dark Blue)
Card:              #ffffff (White)
Muted:             #f8fafc (Very Light)
Border:            #e2e8f0 (Light Gray)

Text Primary:      #0f172a
Text Secondary:    #64748b (Gray)
Text Muted:        #94a3b8 (Light Gray)
```

---

## Animation & Interactions

### Hover Effects
- Cards: `shadow-md` elevation
- Buttons: Background color fade
- Icons: `scale-110` animation
- Rows: Background color transition

### Loading States
- Skeleton loaders for all cards
- Pulse animation (from Tailwind)
- Placeholder text ("Loading...")

### Error States
- Error cards with red border
- Icon: AlertTriangle
- Message: Error description
- Background: Destructive/5%

---

## Accessibility Features

✅ Semantic HTML (`<main>`, `<section>`, `<article>`)  
✅ ARIA labels on interactive elements  
✅ Color + icon meaning (not color-only)  
✅ Proper heading hierarchy (h1 → p)  
✅ Keyboard navigable (Tab order)  
✅ Focus visible states  
✅ Alt text for icons  
✅ WCAG AA contrast ratios  

---

## Performance Optimizations

- No unnecessary re-renders
- Memoized component derivations
- Efficient Tailwind class generation
- Lazy loading ready
- Image lazy loading support
- CSS animations (GPU accelerated)

---

## Design Tokens Used

```css
/* Spacing */
gap-3, gap-4, gap-6
p-2, p-3, p-4, p-6
m-1, m-2, m-4

/* Typography */
text-xs, text-sm, text-base, text-2xl, text-3xl, text-4xl, text-5xl
font-medium, font-semibold, font-bold
leading-snug, leading-relaxed

/* Borders & Shadows */
border border-border/50
rounded-lg, rounded-full
shadow-sm, shadow-md, hover:shadow-md

/* Responsive */
grid-cols-2 lg:grid-cols-4
grid-cols-1 lg:grid-cols-2
grid-cols-1 lg:grid-cols-3

/* Transitions */
transition-all, transition-colors, transition-shadow
duration-200, duration-300, duration-500

/* Opacity & Colors */
bg-primary/5, bg-primary/10, bg-primary/50
text-primary, text-muted-foreground, text-foreground
```

---

This completes the **Customer Zero Dashboard UI** with production-ready styling, responsive design, and accessibility compliance.

