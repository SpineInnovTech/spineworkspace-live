## 2026-03-24 - Radix Progress Primitive Value Prop Forwarding

**Learning:** When wrapping Radix UI primitives like `ProgressPrimitive.Root`, destructuring `value` in the component function parameters removes `value` from `...props`. If `value={value}` is omitted on `ProgressPrimitive.Root`, Radix treats `value` as `undefined` (`indeterminate`), which prevents it from generating crucial accessibility attributes like `aria-valuenow`, `aria-valuemin`, and `aria-valuemax` for screen readers.
**Action:** Always verify that destructured state/value props are explicitly forwarded to underlying Radix primitives so ARIA attributes and data states are correctly rendered.

## 2026-03-20 - Accessible Dialog and Sheet Close Triggers

**Learning:** Modal primitives (Dialog, Sheet) often render close buttons without visual focus rings or hover state transitions. Screen reader users and keyboard navigators require explicit `aria-label` attributes and prominent focus states (`focus:ring-2 focus:ring-ring focus:ring-offset-2 hover:opacity-100`) to easily identify and interact with dialog dismiss actions.
**Action:** Always ensure close triggers in overlay components include explicit `aria-label="Close"`, visual focus indicators, and transition states.
