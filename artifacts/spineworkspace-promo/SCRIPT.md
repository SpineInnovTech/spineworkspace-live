# SpineWorkspace — "One governed view" (16:9, 30.0 s)

Treatment
- Promise: humans and AI share one governed view of the business; source tools stay authoritative.
- Identity: ice canvas #F6FAFF, midnight navy #08092E type, electric blue #0665FF, cyan spine #009FDF. IBM Plex Sans (display 600/700, tight tracking) + IBM Plex Mono labels.
- Hero: a single cyan "spine" thread (persistent layer) that threads every scene, plus a Workbench interface rendered as artwork.
- Motion: thread draw-on (SVG pathLength), masked line-rise kinetic type, card stacking with spring settle; camera push between scenes (scale+blur-free opacity).
- Arc: scattered → connected → assembled → decided → verified → resolved lockup.
- Payoff: ending collapses everything into the logo with the thread becoming a single steady line.

## Shots (cuts on measured music onsets: 5.25, 10.05, 15.05, 21.05, 26.05)
1. open 0–5.25s — Five tool chips (CRM, Support, Finance, Contracts, Docs) drift apart, mono caption "context scattered across tools". 1.6s: headline "Humans govern the business." rises line-by-line; 3.0s "AI helps the work." in blue. Exit: chips fly into the thread, scale 1.08 push.
2. sources 5.25–10.05s — Left column: source cards each with "system of record" badge. Lines draw to a central Fabric node (0.6s stagger). Right: "Your tools stay the systems of record." Mono "authorized scope · read". Exit: node scales up into next scene's card.
3. context 10.05–15.05s — "Fabric" eyebrow. Account context card (fictional "Harbor Freight Lines · renewal", labelled Illustrative example) receives Records, Evidence, Goals, Decisions, Outcomes rows stacking in. Headline "One shared context. Built from what you already own."
4. workbench 15.05–21.05s — Lift. Workbench UI mock: rail, account timeline, Twin panel types "Prepared next step: schedule exec review, draft summary". 3.6s: human approval stamp "Approved · Priya Raman". Caption "The Twin prepares. People decide."
5. runtime 21.05–26.05s — Runtime pipeline: Requested → Approved → Attempted → Accepted → Verified; each node fills on ~0.7s beats, thread runs through. Headline "Runtime governs every step."
6. close 26.05–30.0s — Logo lockup, "Governed shared context for humans & AI", core principle line in mono. Hold, fade to canvas for loop.

## Audio spec
- Runtime: 30 s (SCENE_DURATIONS total 30000 ms).
- Music: ambient electronic, 100 BPM, lift ~15 s, resolved ending, no vocals. bg_music.mp3, ducked to 0.22 in the mix.
- Voiceover (requested): calm male narrator (ElevenLabs premade onwK4e9ZLuTAKqWW03F9, speed 1.05).
  1. open 0.20–4.80 s (vo_1, 4.60 s): "Your business context is scattered. Humans govern. AI helps."
  2. sources 5.60–8.19 s (vo_2, 2.59 s): "Your tools stay the systems of record."
  3. context 10.40–13.33 s (vo_3, 2.93 s): "One shared context, built from what you own."
  4. workbench 15.40–18.82 s (vo_4, 3.42 s): "The Twin prepares the next step. People decide."
  5. runtime 21.35–24.82 s (vo_5, 3.47 s): "Runtime governs every step, through verification."
  6. close 26.45–29.40 s (vo_6, 2.95 s): "SpineWorkspace. One governed view."
  Each line ends ≥0.45 s before the next cut.
- SFX (requested, subtle): whoosh 4.85 s (1.04 s, vol 0.35); tick 10.05 s (0.52 s, 0.3); approval stamp 18.65 s (1.04 s, 0.4); logo chime 26.05 s (2.04 s, 0.35).
- Mix: ffmpeg adelay + amix normalize=0, alimiter 0.95, -t 30.0.
- Playback file: composite_audio.mp3 (element volume 0.95).

## Captions (muted viewing)
- Captions.tsx overlay, one cue per VO line timed to the windows above (scene-relative via useSceneTimer, pause-aware).
- Navy pill (#08092E @86%), ice text, IBM Plex Sans 500 1.5vw, centered at bottom 1.6% — below all headlines, source cards (end ~90%) and the Workbench panel (22–90%).
