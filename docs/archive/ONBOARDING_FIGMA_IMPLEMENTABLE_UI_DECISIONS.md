# Onboarding Figma Translation -> Implementable UI Decisions

Date: March 25, 2026
Scope: L0 onboarding flow in `apps/web/src/components/onboarding/*`

## Context and Constraints

- Target design source: onboarding reference tied to Figma file key `FmyB7wGeMXLiJ38upjK12N` and node `1:2` (documented in [`docs/ONBOARDING_DESIGN_ALIGNMENT.md`](/Users/nirmal/Github/integratewise-live/docs/ONBOARDING_DESIGN_ALIGNMENT.md)).
- Live MCP fetch from this environment is currently blocked by DNS/network resolution, so this translation uses the repository's captured onboarding screenshots in `Screenshots OnBoarding/OnBoarding - Stage *.png` as the visual source of truth.
- Keep backend contract unchanged (`initializeSpine`, `completeOnboarding`, existing onboarding payload keys).

## Global Frame Decisions (All 4 Steps)

- Keep the 4-step shell and card container pattern from [`OnboardingFlow.tsx`](/Users/nirmal/Github/integratewise-live/apps/web/src/components/onboarding/OnboardingFlow.tsx).
- Header structure:
  - Left: logo + `Step {n} of 4`
  - Right: static estimate text (`~15s`, `~30s`, `~25s`, `~45s` per step as shown in screenshots)
- Progress indicator:
  - 4 horizontal segments, active segments in blue, inactive in neutral gray.
- Main card:
  - White surface, large radius (`~24px`), centered max width, airy spacing.
- Button hierarchy:
  - Primary CTA is full-width in each step body.
  - Secondary Back is a compact outlined button at lower-left (steps 2-4).
  - Skip action appears as subtle centered text below primary CTA where applicable.

## Step 1: Welcome + Use Case

Target component: [`steps/WelcomeStep.tsx`](/Users/nirmal/Github/integratewise-live/apps/web/src/components/onboarding/steps/WelcomeStep.tsx)

- Copy and order:
  - Title: `Welcome to IntegrateWise`
  - Subtitle: `Your adaptive knowledge operating system`
  - Prompt line: `How will you use IntegrateWise?`
- Selection UI:
  - 3 cards in one row on desktop (`Personal`, `Work`, `Business`), stacked on narrow screens.
  - Selected card state: stronger border + subtle tinted background.
  - Icons:
    - Personal: purple accent
    - Work: blue accent
    - Business: green accent
- CTA:
  - Single full-width `Continue` button near bottom of card.
  - Disabled until a use case is selected.

Implementation note:
- Current structure is close; adjust copy and CTA width/placement to match screenshot proportions.

## Step 2: Profile (Industry, Department, Company Size)

Target component: [`steps/ProfileStep.tsx`](/Users/nirmal/Github/integratewise-live/apps/web/src/components/onboarding/steps/ProfileStep.tsx)

- Copy:
  - Title: `Tell us about yourself`
  - Subtitle: `This configures your adaptive Spine schema`
- Info banner (required visual detail):
  - Inline banner above fields with database icon and explanatory text.
  - Emphasize `tenant_spine_config` behavior in copy style, but keep implementation language simple for users.
- Form layout:
  - One row, three selects: `Industry`, `Department`, `Company Size`.
  - Default company size remains `51-200 people`.
- Interaction:
  - `Continue` only enabled when Industry + Department are selected.
  - `Back` at left, full-width primary `Continue`, centered `Skip for now`.
- Department list behavior:
  - Preserve grouped taxonomy (`Revenue & Growth`, `Technology`, `Operations`, `Corporate`) for scanability.
  - If native `<select>` cannot support visible category headers cleanly, switch to custom popover/listbox.

Implementation note:
- Current logic is correct; focus changes on spacing, banner tone, and dropdown visual parity.

## Step 3: Goals + Workspace

Target component: [`steps/GoalsStep.tsx`](/Users/nirmal/Github/integratewise-live/apps/web/src/components/onboarding/steps/GoalsStep.tsx)

- Copy:
  - Title: `Set your goals & workspace`
  - Subtitle: `Choose your primary goal and create your first workspace`
  - Prompt: `What would you like help with first?`
- Goal picker:
  - 5 equal cards in a row on desktop:
    - Organize knowledge
    - Get insights
    - Track context
    - Improve team
    - Automate work
  - Selected state includes clear border highlight and check marker.
- Workspace block:
  - Divider after goals.
  - Label `Create your first workspace`.
  - Workspace Name input full width.
  - 4-option segmented choice (`Company`, `Department`, `Client`, `Project`) with one active chip.
- Actions:
  - Back left.
  - Full-width `Continue` CTA.

Implementation note:
- Current component already matches structure; tune card heights, icon sizing, and CTA/full-width behavior for pixel parity.

## Step 4: Connect Data Sources

Target component: [`steps/ConnectorsStep.tsx`](/Users/nirmal/Github/integratewise-live/apps/web/src/components/onboarding/steps/ConnectorsStep.tsx)

- Copy:
  - Title: `Connect your data sources`
  - Subtitle: `Select tools to integrate (you can add more later)`
- Category layout:
  - `Structured Data` + `Flow A`
  - `Unstructured Data` + `Flow B`
  - `AI Chats` + `Flow C`
- Grid pattern:
  - 3-column connector buttons per row on desktop.
  - Selected connector style:
    - Flow A selected = blue-tinted
    - Flow B selected = purple-tinted
    - Flow C selected = green-tinted
    - Include check icon before label.
- Status banner:
  - Show selected connector count and onboarding sync expectation.
- Final CTA:
  - Primary button text `Launch Workspace`.
  - Visual treatment should be blue -> violet gradient.
- Skip action:
  - `Skip — I'll connect tools later`.

Critical product decision:
- Include Flow C connectors in onboarding selection UI for parity with design.
- Keep existing backend behavior where only Flow A triggers creamy sync and loader; Flow B/C are saved as preferences and connected later as needed.

## Mapping to Code Changes

1. [`OnboardingFlow.tsx`](/Users/nirmal/Github/integratewise-live/apps/web/src/components/onboarding/OnboardingFlow.tsx)
   - Step-duration text map by step index.
   - Keep header/progress shell consistent across steps.
2. [`steps/WelcomeStep.tsx`](/Users/nirmal/Github/integratewise-live/apps/web/src/components/onboarding/steps/WelcomeStep.tsx)
   - Copy + spacing + full-width CTA alignment with screenshot.
3. [`steps/ProfileStep.tsx`](/Users/nirmal/Github/integratewise-live/apps/web/src/components/onboarding/steps/ProfileStep.tsx)
   - Banner styling/copy refinement and dropdown parity.
4. [`steps/GoalsStep.tsx`](/Users/nirmal/Github/integratewise-live/apps/web/src/components/onboarding/steps/GoalsStep.tsx)
   - Goal card dimensions and selected-state indicator fidelity.
5. [`steps/ConnectorsStep.tsx`](/Users/nirmal/Github/integratewise-live/apps/web/src/components/onboarding/steps/ConnectorsStep.tsx)
   - Add Flow C section to onboarding UI.
   - Flow-aware selected styles and gradient launch CTA.

## Acceptance Criteria

- 4-step onboarding visually matches screenshot reference for layout, hierarchy, and control states on desktop.
- Responsive behavior preserves readability and avoids horizontal overflow at 375px width.
- Step validation behavior remains intact:
  - Step 1 requires use case.
  - Step 2 requires industry + department.
  - Step 3 requires goal + workspace name.
  - Step 4 allows zero or more connectors with skip.
- Backend requests (`initializeSpine`, `completeOnboarding`) remain schema-safe and unchanged in shape.
