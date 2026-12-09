# Backlog and decisions

The working to-do list, kept here so it survives lost chat or session memory.
Update it in the same PR as any decision or item it records.

## Next: full Sandhyavandanam flow (in progress)

Plan doc: https://claude.ai/artifact/XDkUzQiEBP6SKdxbt6eLf9. The source is
`book_Books_sandhyavandhanam.pdf`, printed pp.3-24, plus the Q&A section
(PDF page = printed page + 2). Check every text against the page images,
because the `.md` garbles some lines: the dig devata last line is
కామోఽకార్షీన్మన్యురకార్షీన్నమో నమః, and the PDF has దిశై where the `.md` has దిశాయై.

Shape: practice = shuddhi → achamanam → pranayamam → sankalpam → `sandhya`.
`sandhya` expands in the UI into book steps 6-24 for the chosen time
(pratah / madhyahnika / sayam), served by `/v1/sandhya`. It ships as 3 PRs:
backend texts, then text cards, then diagrams once their PNGs are approved.
All 12 open questions are answered; build started 2026-12-09.

- [x] PR 1 (backend): `rituals/sandhya/`, `GET /v1/sandhya?time&lang&length`, pravara "దాస శర్మాహం" (Q8).
- [x] PR 2 (frontend, same PR as backend): practice row → `sandhya` step, step cards with posture/facing badges, Gayatri count chooser (10/11/28/108/1008, remembered), ashtakshari counter, chaturtha arghya from the clock + toggle, progress bar split Preparation | Gayatri | Upasthanam.
- [x] Upasthanam hymn in a recitation box on its card, expanding into the read-along reader (see "Swipe and recitation box" below).
- [x] Diagrams (same PR; v2 approved as a first draft 2026-12-09, with the app's Thenkalai namam): sprinkle, palm, arghya, compass (starts at the first direction, west in the evening), sun mudra, avahana mudra. `src/sandhya/SandhyaDiagram.tsx`.
- [ ] Later: polish the diagrams (user may supply AI-generated images; prompts in project files `sandhya/diagram-prompts.md`).

Decisions (user, 2026-12-09):
- Q1: pranayamam before japa is ×11 in Long and ×3 in Short.
- Q2: Gayatri japa defaults to 11. The ashtakshari is always on: ×11 in
  Long, ×3 in Short. The card says other counts are fine.
- Q3: japa hand position follows book Q43: navel in the morning, heart at
  noon, nose in the evening.
- Q4: the chaturtha (prayaschitta) arghya shows automatically from the clock
  (sunrise/sunset), with a manual toggle.
- Q5: atma pradakshina (అసావాదిత్యో బ్రహ్మ) happens every time, after the last
  arghya, using the book's short words.
- Q6: the evening prashana keeps the book's యద్రాత్రియా (no correction).
- Q7: the morning prashana viniyoga stays as the book prints it. Noon and
  evening prashana and upasthanam viniyoga lines are added from web
  sources, marked FOR REVIEW (see below).
- Q8: abhivadanam reads "… దాస శర్మాహం" everywhere pravara is shown (done in PR 1).
- Q9: pravara is said twice, as printed (after the dig devata namaskaram and
  after surya vandanam).
- Q10: Short differs from Long only in the Q1/Q2 counts.
- Q12: Vedic svara marks are skipped for now, to be added later across all texts.

Viniyoga lines to add, FOR REVIEW. They are not in the book. Source:
Narayana Yati, Sandhyavandana Bhashyam (vishvasa.github.io), with Rangachari,
Sri Vaishnava Brahmanas, agreeing for noon:
- Noon prashana (ఆపః పునన్తు): ఆప ఋషిః, అనుష్టుప్ ఛందః, బ్రహ్మణస్పతిర్దేవతా, అపాం ప్రాశనే వినియోగః
- Evening prashana (అగ్నిశ్చ): సూర్య ఋషిః, గాయత్రీ ఛందః, అగ్నిర్దేవతా, అపాం ప్రాశనే వినియోగః
- Noon upasthanam (ఆసత్యేన, 6 riks): హిరణ్యస్తూప ఋషిః, త్రిష్టుప్ / గాయత్రీ / జగతీ / ఉష్ణిక్ ఛందాంసి, సవితా దేవతా, మాధ్యాహ్నిక సంధ్యోపస్థానే వినియోగః
- Evening upasthanam (ఇమం మే వరుణ): దేవరాత ఋషిః, గాయత్రీ జగతీ త్రిష్టుభః ఛందాంసి, సవితా దేవతా (expected వరుణ; check), ఉపస్థానే వినియోగః

## Code, API, security and UX review (2026-12-09)

Report: https://claude.ai/artifact/QiQ5D7EiZ4SR247cuZqa7b (read-only review of
96f2dba by four reviewers). Decision: keep one Vercel project with Services; no
split into two projects for now. Fixes go one at a time, each in its own PR.

- [x] **API caching** (user decision 2026-12-09): Vercel CDN only, via
  `Cache-Control` set in `api/cache.py`; no Redis. Book-text routes get
  `public, max-age=0, s-maxage=86400, stale-while-revalidate=86400`; Vercel
  purges the CDN on every deploy, so a text change is never served stale.
  `/v1/sankalpam` (provider, clock, place, name) and `/v1/pravara` (name and
  gotra in the URL) are `no-store`. Every error (4xx/5xx) is `no-store`.
  Check in production with `curl -sI`: `x-vercel-cache` goes MISS, then HIT.
  A HIT never reaches the function, so it doesn't appear in function logs.
- [ ] Next from the report, in the order the user picks: Sankalpam input
  checks + rate limit, CI, UX fixes, provider tests, i18n + PWA.

## Done: swipe between cards and the recitation box (approved 2026-12-09)

Mockups: project files `swipe-upasthanam/` (1-2 now vs proposed, 4-6 the
recitation box, key frames and GIFs).

- [x] **Swipe is the standard in every practice flow** (Sandhyavandanam,
  Yajnopavita, pooja), as well as the buttons, which stay. Swipe left = next,
  right = back; the card follows the finger and the next one slides in. Only a
  mostly sideways drag counts. No swipe past the last card (Done stays a tap).
  ← / → keys on a computer. No slide with reduced motion. One-time
  "swipe to move" hint on touch screens. Code: `src/ui/swipe.ts`.
- [x] Swipe guards: never starts on a japa / round counter or the breath ring
  (`data-noswipe`; a count would be lost on leaving the card); off while the
  reader is open. The Achamanam / Pranayamam decks keep the swipe for their own
  steps and pass it to the flow at their first / last step.
- [x] **Recitations sit on the card** in a box that scrolls on its own (about 3
  verses). ⤢ grows it into the full-screen read-along reader (~0.3 s), ⤡
  shrinks it back. The reader opens at the verse showing in the box; the box
  comes back scrolled to (and highlighting) the verse reached. Used by the
  upasthanam hymn and every pooja recitation. The pooja tick list stays; the
  box replaces "Begin recitation". Rejected: a Reader | On card toggle.
- [x] Backend: `/v1/sandhya` steps carry `hymn` (verses of lines); the
  upasthanam's viniyoga and riks moved there, one rik per verse. The noon
  sun-mudra instruction and drawing travel with the last rik into the reader.

## Later

- **Ashaucha mode:** stop after arghya, with no japa or upasthanam (book Q18).
- **Short Sandhyavandanam based on the core parts:** arghya, japa ×10 and
  upasthanam (book Q19, Q36). Only if wanted; no source permits skipping
  steps just to save time.
- **Yajnopavita pratishtha:** consecrating new threads (book pp.43-44). త్రయంబకం
  isn't in the book.
- **Transliterating English names into Telugu** in Sankalpam and Pravara
  (Azure Translator transliterate suggested).
- **Customary Sanskrit tithi forms** (ప్రతిపత్ తిథౌ …). The book lists only
  the Telugu names.
- **Vedic svara marks** on recitation texts. The book prints them on the
  upasthanam hymns.
- **Yajnopavita holding-pose drawing:** show options as PNGs for approval
  first.
- **More places** in the desha table (`rituals/sankalpam/desha.py`).
- **Profile sync across devices.** Today it is in localStorage only.
- **Audio** for mantras, which needs a priest recording.

## Priest review

Everything ritual-text is unverified. Specifically:
- Sankalpam, Pravara, Achamanam, Pranayamam, pooja, Yajnopavita and Gayatri
  wording.
- Vishvamitra pravara and Bharadwaja pravara (web-sourced).
- Desha / place lines.
- The noon and evening viniyoga lines above, especially the evening
  upasthanam devata (సవితా vs వరుణ).
- The evening prashana యద్రాత్రియా, which is kept as printed.
