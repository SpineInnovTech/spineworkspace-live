# SpineWorkspace — "One governed view" (9:16 Vertical Social, 30.0 s)

Treatment
- Promise: humans and AI share one governed view of the business; source tools stay authoritative.
- Identity: ice canvas #F6FAFF, midnight navy #08092E type, electric blue #0665FF, cyan spine #009FDF. IBM Plex Sans (display 600/700, tight tracking) + IBM Plex Mono labels.
- Hero: a single cyan "spine" thread (persistent layer) that threads every scene, plus a vertical Workbench interface rendered as artwork.
- Format: 9:16 vertical social cut (1080×1920) for muted mobile feeds (Reels, Shorts, TikTok). Scene content stays within the upper 8%–80% band so headlines, chips, cards, and footnotes never collide with captions or bottom platform UI.
- Arc: scattered → connected → assembled → decided → verified → resolved lockup.

## Shots (cuts on measured music onsets: 5.25, 10.05, 15.05, 21.05, 26.05)
1. open 0–5.25s — Six tool chips (CRM, Support desk, Email threads, Finance ledger, Contracts, Shared docs) drift apart, mono caption "context, scattered across tools". 1.6s: headline "Humans govern the business." rises line-by-line; 2.8s "AI helps the work." in blue.
2. sources 5.25–10.05s — Headline "Your tools stay the systems of record." Five source cards each with "SYSTEM OF RECORD" badge draw lines up to a central FABRIC node. Mono "authorized scope · source permissions respected".
3. context 10.05–15.05s — "Fabric" eyebrow. Account context card (fictional "Harbor Freight Lines — renewal", labelled Illustrative example) receives Records, Evidence, Goals, Decisions, Outcomes rows stacking in. Headline "One shared context. Built from what you already own."
4. workbench 15.05–21.05s — Lift. Vertical Workbench UI mock: header bar, account timeline, Twin draft panel types "Prepared next step: schedule exec review with Harbor Freight, attach escalation summary." 3.7s: human approval stamp "APPROVED · by Priya Raman · Account lead". Headline "The Twin prepares. People decide."
5. runtime 21.05–26.05s — Vertical Runtime pipeline: Requested → Approved → Attempted → Accepted → Verified; each node fills on ~0.75s beats, vertical cyan spine draws through. Headline "Runtime governs every step."
6. close 26.05–30.0s — Logo lockup, "Governed shared context for humans & AI", three core principle lines in mono. Hold, fade to canvas for loop.

## Audio & Voiceover Windows
- Runtime: 30 s (SCENE_DURATIONS total 30000 ms).
- Music: bg_music.mp3 (100 BPM, lift ~15 s, resolved ending, no vocals).
- Voiceover windows (aligned to the 30.0 s master cut, relative to each scene start):
  1. open 0.20–4.80 s (scene-relative 0.20–4.80 s): "Your business context is scattered. Humans govern. AI helps."
  2. sources 5.60–8.19 s (scene-relative 0.35–2.94 s): "Your tools stay the systems of record."
  3. context 10.40–13.33 s (scene-relative 0.35–3.28 s): "One shared context, built from what you own."
  4. workbench 15.40–18.82 s (scene-relative 0.35–3.77 s): "The Twin prepares the next step. People decide."
  5. runtime 21.35–24.82 s (scene-relative 0.30–3.77 s): "Runtime governs every step, through verification."
  6. close 26.45–29.40 s (scene-relative 0.40–3.35 s): "SpineWorkspace. One governed view."
  Each line ends ≥0.45 s before the next cut.

## Captions (muted mobile viewing)
- Captions.tsx overlay, one cue per VO line timed to the scene-relative windows above via useSceneTimer (pause-aware).
- Navy pill (#08092E @88%), ice text (#F6FAFF), IBM Plex Sans 500 3.6vw, balanced wrapping inside 8% horizontal margins, anchored at bottom 11.5% — clear of all scene headlines, chips, cards, and footnotes (which end ≤80.5%) and above bottom Reels/Shorts/TikTok platform UI safe zones.
