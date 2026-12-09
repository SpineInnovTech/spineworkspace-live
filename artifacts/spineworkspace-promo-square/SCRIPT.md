# SpineWorkspace — "One governed view" (1:1 square, 30.0 s)

Square recomposition of the 16:9 promo for LinkedIn / X feeds. Same treatment, canon copy, palette (#F6FAFF / #08092E / #0665FF / #009FDF), IBM Plex Sans + Mono, same cut times. All sizing in vmin; compact centered framing.

## Shots (cuts on measured onsets of the shared bed: 5.25, 10.05, 15.05, 21.05, 26.05)
1. open 0–5.25 — Six tool chips burst from center to the four corners/edges; "context, scattered across tools" caption; centered headline "Humans govern / the business." then blue "AI helps the work."
2. sources 5.25–10.05 — Top-left headline "Your tools stay the systems of record."; five SYSTEM OF RECORD cards in a row at 70%; cyan curves draw up into central FABRIC node; mono scope line.
3. context 10.05–15.05 — Split square: headline left column, illustrative Harbor Freight Lines context card right with Records/Evidence/Goals/Decisions/Outcomes stacking in.
4. workbench 15.05–21.05 — "The Twin prepares. People decide." over a centered Workbench card; Twin draft types; APPROVED stamp (Priya Raman) at 3.7 s.
5. runtime 21.05–26.05 — Centered headline; horizontal Requested→Verified pipeline fills left-to-right on 0.75 s beats; authority line.
6. close 26.05–30.0 — Logo, "Governed shared context for humans & AI", core principle in mono; fade for loop.

## Audio spec
- Runtime: 30 s. Music: reuses the 16:9 promo bed (ambient electronic, 100 BPM, no vocals) whose onsets the cuts already sit on. Playback file: bg_music.mp3.

## Captions (muted feeds)
- `Captions.tsx` overlay, one timed cue per scene synchronized to `SCENE_DURATIONS` via `useSceneTimer` (pause-aware, resets on scene loop/jump).
  1. open 0.20–4.80 s: "Your business context is scattered. Humans govern. AI helps."
  2. sources 0.35–2.94 s (5.60–8.19 s total): "Your tools stay the systems of record."
  3. context 0.35–3.28 s (10.40–13.33 s total): "One shared context, built from what you own."
  4. workbench 0.35–3.77 s (15.40–18.82 s total): "The Twin prepares the next step. People decide."
  5. runtime 0.30–3.77 s (21.35–24.82 s total): "Runtime governs every step, through verification."
  6. close 0.40–3.35 s (26.45–29.40 s total): "SpineWorkspace. One governed view."
- Navy pill (#08092E @88%), ice text (#F6FAFF), IBM Plex Sans 500 `2.5vmin`, centered within the 1:1 safe area (`bottom: 7vmin`, `left/right: 7vmin`). All six scenes keep cards and typography above 83% height so captions never overlap content.
