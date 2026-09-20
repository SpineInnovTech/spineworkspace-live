## 2026-03-20 - Accessible Dialog and Sheet Close Triggers
**Learning:** Modal primitives (Dialog, Sheet) often render close buttons without visual focus rings or hover state transitions. Screen reader users and keyboard navigators require explicit `aria-label` attributes and prominent focus states (`focus:ring-2 focus:ring-ring focus:ring-offset-2 hover:opacity-100`) to easily identify and interact with dialog dismiss actions.
**Action:** Always ensure close triggers in overlay components include explicit `aria-label="Close"`, visual focus indicators, and transition states.
