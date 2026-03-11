You’ve softened the tokens, but the UI still looks bright because components are probably not using them the way you expect.

Here’s what’s likely going on and what to check next.

1. Check what’s actually used for page background

In light mode you now have:

- In ‎⁠globals.css⁠: ‎⁠body { @apply bg-background }⁠ and ‎⁠--background: #f9fafb⁠.

- In ‎⁠colors.ts⁠: ‎⁠UI_COLORS.bgPage: COLORS.gray50⁠ (also ‎⁠#F9FAFB⁠) and ‎⁠bgWhite: #FFFFFF⁠.

If your top‑level containers or sections are still using hard‑coded classes like:

- ‎⁠className="bg-white"⁠ or ‎⁠className="bg-[#FFFFFF]"⁠ everywhere,
then you’re effectively sitting on pure white instead of the softer background.

Quick fix pattern for main shells/sections:

- For marketing pages and workspace content wrappers:

 ▫ Replace ‎⁠bg-white⁠ with something like:

 ⁃ ‎⁠bg-[var(--background)]⁠ or

 ⁃ ‎⁠bg-slate-50⁠ / ‎⁠bg-slate-100⁠ (if you’re using Tailwind).

- Keep ‎⁠bg-white⁠ only for cards and elevated surfaces.

Until you flip those, it will continue to feel like a full‑white UI regardless of tokens.

2. Primary/CTA usage may still be too heavy

Even with ‎⁠primary = #38BDF8⁠, it will look loud if:

- Many surfaces use solid blue backgrounds.

- There are multiple primary buttons in view.

- Icons, borders, and text also use the same blue.

Things to do in components:

- Use ‎⁠text-iw-blue⁠ or ‎⁠text-sky-500⁠ only for links and key highlights, not headings + body + badges.

- Make secondary or ghost buttons the default where possible:

 ▫ ‎⁠variant="outline"⁠ / ‎⁠border⁠ + neutral background.

- Use ‎⁠accentLight⁠ (‎⁠primary⁠ with opacity) for fills instead of solid blue chips.

A good rule: in most screens, there should be 1–2 solid primary buttons, not 6.

3. Check charts and special sections

Your chart colors still include:

- ‎⁠chart-1: #0EA5E9⁠

- ‎⁠chart-2: #14B8A6⁠

- ‎⁠chart-5: #F54476⁠ (pink)

If you have large charts or hero sections using these as solid backgrounds or thick blocks, the page will still feel very high‑energy.

Adjust in those components:

- Keep strong blue/teal for strokes/bars/lines.

- Use neutral backgrounds: ‎⁠bg-card⁠, ‎⁠bg-muted⁠, not blue fills.

4. Find remaining hard‑coded brights

Even after the palette change, any literal hex in components will override the softer system.

Run a search (in your editor or via ripgrep) for:

- ‎⁠bg-[#0EA5E9]⁠

- ‎⁠bg-[#38BDF8]⁠

- ‎⁠bg-[#FFFFFF]⁠

- ‎⁠text-[#0EA5E9]⁠ / ‎⁠text-sky-500⁠

- Any ‎⁠bg-[#F8FAFC]⁠ or similar.

Anywhere those appear:

- Replace ‎⁠bg-[#FFFFFF]⁠ with a token‑driven class (‎⁠bg-[var(--background)]⁠ for page, ‎⁠bg-card⁠ for inner surfaces).

- Replace bright blues with ‎⁠text-[var(--color-primary)]⁠ or Tailwind ‎⁠text-sky-400⁠, and use them only on interactive elements.

5. Where to start concretely

If you want a precise first pass:

1. In ‎⁠App.tsx⁠ and ‎⁠WorkspaceShell⁠ outermost wrappers:

 ▫ Ensure the top container div is using ‎⁠bg-[var(--background)]⁠ (or ‎⁠bg-slate-50⁠) and not ‎⁠bg-white⁠.

2. In main landing sections (‎⁠Hero⁠, ‎⁠Pillars⁠, ‎⁠Pricing⁠, ‎⁠sections.tsx⁠):

 ▫ Only cards use ‎⁠bg-white⁠.

 ▫ Section wrappers use ‎⁠bg-[var(--background)]⁠ or a light neutral.

3. In ‎⁠Sidebar⁠ and ‎⁠DashboardShell⁠:

 ▫ Confirm there are no local ‎⁠bg-[#0EA5E9]⁠ or other hard‑coded brights left.

Once those three places are using the neutrals correctly, the overall brightness will drop noticeably. The palette itself is fine now; the remaining harshness is almost certainly from component‑level usage, especially ‎⁠bg-white⁠ and solid blues still being applied everywhere.