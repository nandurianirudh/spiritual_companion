# Backlog and decisions

The working to-do list, kept here so it survives lost chat or session memory.
Update it in the same PR as any decision or item it records.

## Audit and polish build (2026-12-20)

The 36-item audit and the approved before/after pictures, built as one PR (see CHANGELOG.md,
Unreleased). User decisions behind it, 2026-12-19 and 2026-12-20:
- First visit in English; save word భద్రపరచు; step names in the ం form; version 0.1.0.
- Laptop option A from 900 px, step list on the LEFT.
- Gokarna: three straight fingers, thumb and folded index in cream, as in the original.
- Library Sankalpam defaults to Shodashopachara pooja at the current time.
- Time zone setting: IST by default, common zones, "More time zones" opens the full list. The
  server stays on IST; only display and typed times follow the setting.
- Vessels and seating asked once, on "Before you begin".
- Logo: his chariot concept 1 in maroon, redrawn as a vector; app icon = the chariot wheel, no
  lettering.
- About is about the app; "Who is Nanduri VPS Anirudh?" is one FAQ ("stellar", "more than half a
  decade", his words). Credit: Nanduri VPS Anirudh, also known as Anirudh Nanduri or Nanduri
  Anirudh. Contact LinkedIn only, no email anywhere.
- FAQ one language at a time; English marked as AI translation; source line JET, Sitanagaram,
  2001; Telugu title తరచుగా అడిగే ప్రశ్నలు.
- Terms and Privacy v2 (no claim of complete knowledge, built for his own practice, corrections via
  LinkedIn).

Open:
- [ ] Telugu FAQ answers come from the scan transcription (`book_Books_sandhyavandhanam.md`) with
  wrapped lines joined and the obvious scan slips fixed (జవము → జపము and the like). A read-through
  against the scan is still worth doing.
- [ ] 18 possible book misprints listed for a priest's check (project files
  `sarathi/audit/drafts/faq-translation-checks.md`), plus the list checks: years 13 and 55
  (Pramadi, Durmukhi), Dvapara yuga 8,66,000, Shakuni before Bhadra, khanda 3 చరు. The app shows
  the book as printed.
- [ ] Later: a "Mantra meanings" FAQ section from book pp.74-88 (not translated yet).

## Library search (user request 2027-01-01)

- [x] As-you-type search at the top of the Library, Telugu and English at the same time: titles in
  both scripts, group names, and every line of every text. Small typos are forgiven; a line result
  opens the text at that verse. It matches on the device (`src/library/fold.ts`, `search.ts`) over
  one download, `GET /v1/search-index`, so there is no search server to run.
- [x] Shortcuts: a fixed number for every text, the first letters of its name (nkv), and a recently
  opened list on the empty box. Numbers live only in `NUMBERS` (`rituals/texts/data.py`) and reach
  the app through the API, so a changed number shows by itself. Book page numbers were rejected.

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
- Q12: Vedic svara marks are skipped for now, to be added later across all texts. (Pooja texts done 2026-12-15; see "Ritual expert's review".)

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
split into two projects for now. Every item was discussed and decided first, then
all of them were built together in PR 12 (user decision 2026-12-09; final plan:
https://claude.ai/artifact/TAYEDdvYgaDoFRoZ9FdyWc).

- [x] **API caching** (user decision 2026-12-09): Vercel CDN only, via
  `Cache-Control` set in `api/cache.py`; no Redis. Book-text routes get
  `public, max-age=0, s-maxage=86400, stale-while-revalidate=86400`; Vercel
  purges the CDN on every deploy, so a text change is never served stale.
  `/v1/sankalpam` (provider, clock, place, name) and `/v1/pravara` (name and
  gotra in the URL) are `no-store`. Every error (4xx/5xx) is `no-store`.
  Check in production with `curl -sI`: `x-vercel-cache` goes MISS, then HIT.
  A HIT never reaches the function, so it doesn't appear in function logs.
  `/v1/panchangam` is `no-store` too.
- [x] **API:** inputs are checked before any provider call (lat/lng range,
  time zone, date 1950-2100, HH:MM, name/gotra length) and lat/lng are rounded
  to 2 decimals; one error shape `{error:{code,message,param}}`, 400 instead of
  422; provider timeouts 3 s connect / 8 s read, one retry, the 3 day-fetches in
  parallel on a shared client; enums for closed sets; typed Pydantic models on
  every route (no open dicts); `GET /v1/panchangam`; `/health` has version and
  commit; texts 404 only for unknown ids; `/docs` tagged. Kept by decision:
  name and gotra in the URL, Hyderabad as the default place (the response says
  `location_default`), `/docs` public.
- [x] **UI errors:** 400 shows under the field, with the same checks before
  sending; 429 says try again in a minute; book texts fall back to the copy saved
  on the device (Offline badge); a Sankalpam that can't be fetched offers Retry
  or Continue with blanks, never the stale sample as today. Messages in te/en,
  plain words, never blocking the flow.
- [x] **UX:** Sandhya start screen shows only the length; the progress bar only
  shows progress and opens a step list (no extra 7/16 chip); reader and sheets
  trap focus, Esc closes, focus returns to ⤢; offline app (texts saved after
  first use, Sankalpam online only); 44px tap targets; bad links open Today and
  a crash shows a way back; darker saffron text; "Step X of N" announced and
  in the tab title; remaining English translated; "Still loading…" after 3 s.
- [x] **Code quality:** CI (backend tests, ruff, mypy; frontend typecheck,
  ESLint, tests, build, schema/sample drift check); provider tests on recorded
  fixtures; samples generated by `backend/scripts/gen_samples.py`; ESLint
  react-hooks with no disabled effects; PracticeFlow data in hooks; samples
  lazy-loaded; Docker removed; Dependabot; `.env*`/`.vercel/` ignored.
  Not doing: splitting `styles.css`, Vercel Runtime Cache, build-time JSON.
- [x] **Panchangam cache on the phone** (user decision 2026-12-09): a live answer is
  reused for the same date and place (lat/lng at 2 decimals, never name or gotra)
  until 1 minute before the first tithi/nakshatra/yoga/karana end or the next
  sunrise; then fetched fresh. Errors and the sample are never cached. Panchangam
  is kept in localStorage (`src/api/panchangamCache.ts`); a built Sankalpam text
  is reused in memory only, for the same window.
- [ ] **Outside the repo, ask first:** Vercel WAF rate limit on `/v1/sankalpam`
  (about 30/min per IP, start in Log mode); GitHub secret scanning, push
  protection and branch protection on `main` (require CI).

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

## Done: Library groups and the Purvangam label (decided 2026-12-09)

- [x] Library lists named groups instead of "Steps / Texts": మూల విధులు · Building blocks
  (shuddhi, achamanam, pranayamam, sankalpam, pravara, vessel setup), then
  వేద సూక్తాలు · Vedic hymns, అష్టోత్తర శతనామావళులు · Ashtottarams, శ్లోకాలు · Shlokas,
  కీర్తనలు · Songs. Each row is tagged with the practices that use it; pooja
  recitations also say which upachara recites them. Rejected names: Preparation,
  a three-way split (Purification / Your sankalpam & pravara / Pooja setup), Rites,
  Karmangas.
- [x] The progress bar's opening part is పూర్వాంగం · Purvangam (was సిద్ధత · Preparation),
  in every practice. Not "Building blocks": in Sandhya it also covers marjanam, arghya, tarpanam.
- [x] `LICENSE`: all rights reserved, no open-source license; README says so.
- [x] Library texts open as plain text; ▶ Start read-along opens the pooja reader (highlight, Previous / Next with verse count, Done back to the text). The place is kept per text, script and length on the device ("Continue read-along at verse 4", or from verse 1); finishing forgets it. Not automatic (user, 2026-12-09).
- [x] About page (Profile → About, `#/profile/about`; text in `src/about/content.ts`, user-approved v5: About Saarathi, Why I built it, About the creator; Telugu side fully in Telugu script), a first-visit intro line on Today (× hides it for good), and a footer "© 2026 Nanduri V P S Anirudh · About · LinkedIn" on Today and About. Contact is LinkedIn only, never GitHub (user, 2026-12-09).

## Done: You tab and a quieter header (decided 2026-12-09)

- The third tab is **You · మీరు** with two collapsible sections, one open at a time:
  Profile (name, gotra, place; Save button) and Settings (script, theme, default
  Short/Long, vessels, seating, patra guide, threads, ashtottaram; saved on tap).
  About is a row underneath. Mockup: project files menu/3-you-tab.png.
- The header no longer has ⌂ or the theme and script pills; the tab bar navigates.
  The Short/Long pill shows only where it changes something: inside a practice flow,
  and on a Library text that has a short version (today: mangalam, mantrapushpam).
  Hidden on Today, Library list, building blocks, single-version texts, You, About.
  This replaces the earlier "toggles on every screen" decision.

## Done: Nityanusandhanam source credit (fixed 2026-12-10)

- [x] `nityanusthanam_230312_184928.pdf` is the Mumukshujana Mahapeetham
  Nityanusandhanam, not a Jeeyar Educational Trust book (user correction).
  Code docstrings, corpus README and CLAUDE.md now say so. JET remains the
  publisher of `book_Books_sandhyavandhanam.pdf` only.
- [x] New Library texts (user OK 2026-12-10): పంచాయుధ స్తోత్రము (pp.25-26) and
  శరణాగతి (p.27). Panchayudha's Long version ends with శరణాగతి, as the user's
  family recites it; Short is the stotram alone.
- [x] వరదోభవ (pp.79-80), Telugu Hanuman song, under Songs; typed as printed.
- [x] సమష్టి ప్రార్థన, morning (pp.3-5) and night (p.6 + the shared ప్రార్థన),
  in a new Library group ప్రార్థనలు · Prayers (text kind `prayer`).
- [x] ధ్యేయస్సదా · గాయత్రీ మంత్రము (p.7): Short = Gayatri only, Long = from the
  top plus p.187's శాంతి మంత్రము (user, 2026-12-10).
- [x] గురుస్తుతి 1 (భక్తావతంస…, p.9, 5 verses) and గురుస్తుతి 2 (ఆరాధ్యమో…, p.1,
  6 verses). యో నిత్యమచ్యుత…, భూతం సరశ్చ…, అస్మద్దేశిక… belong to the dhyana slokas.
- [x] ధ్యాన శ్లోకాలు group (kind `dhyana`): 8 separate slokas, one row each
  (శ్రీశైలేశ, లక్ష్మీనాథ, యో నిత్యమచ్యుత, మాతా పితా, భూతం సరశ్చ, అస్మద్దేశిక,
  సవ్యం పాదం, లక్ష్మీం క్షీర). No Gurustuti verses here (user, 2026-12-11).
- [x] Short ⓘ note per dhyana sloka (whom it praises, author), Library page only;
  texts can carry an optional lang-keyed `note` (user OK 2026-12-11).

## Done: Sankirtanalu in the Library (user GO 2027-01-01)

- [x] New group సంకీర్తనలు · Sankirtanalu (text kind `sankirtana`, after Songs), from
  `bhajanakeertnalu.pdf` (Bhajana Keertanalu): నారాయణ కృష్ణ వామన (pp.101-102),
  నారాయణహరి గోవిందాయని (pp.26-27), రామానుజ రామానుజ (p.154), నారాయణ నారాయణ
  జయగోపాలహరే (p.154), శ్యామసుందర బాలకృష్ణా (pp.35-36). Typed as printed.
- [x] Songs (కీర్తనలు) and Sankirtanalu shown as one group, సంకీర్తనలు · Sankirtanalu, last in the
  Library so new songs continue the numbers (user, 2027-01-02). The text kinds `song` and
  `sankirtana` stay apart: only a `sankirtana` pins its pallavi.
- [x] Text `lali` is titled లాల, as the book prints it (p.84), not లాలి (user, 2027-01-02); its
  text was compared line by line with pp.84-86 and two slips fixed. The id stays `lali`.
- [x] Read-along pins the pallavi above the charanams (user, 2027-01-01; rejected: pallavi as
  its own stop after each charanam, and pallavi repeated inside each charanam's card).

## Done: own domain (user GO 2026-12-18)

- [x] App moved to https://saarathi.nandurianirudh.com (Vercel primary domain;
  CNAME `saarathi` in Cloudflare, DNS only). The old
  `spiritual-companion-two.vercel.app` 308-redirects to it (`vercel.json`).
  Profiles live in localStorage per origin, so anyone who saved one on the old
  URL saves it again once.

## Later

- **Vercel Web Analytics** (parked 2026-12-10).
- **TypeScript 7:** Dependabot PR 21 closed 2026-12-17 because openapi-typescript
  (peer `^5.x`) and typescript-eslint (`<6.1`) don't support it yet; Dependabot
  skips TypeScript majors (`.github/dependabot.yml`). Upgrade once both do, and
  remove that ignore.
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
- **Vedic svara marks on the Sandhya upasthanam hymns.** The book prints them
  there too; the pooja's Vedic texts have them since 2026-12-15 (below).
- **Stutimala, pages missing from the scan:** printed pp.332-333, 428-429
  and 482 aren't in the PDF; type them if a fuller copy turns up. The rest
  of the book is in `documents/book_Books_Sripathi_Stutimala_Telugu-1.md`.
- **Yajnopavita holding-pose drawing:** show options as PNGs for approval
  first.
- **More places** in the desha table (`rituals/sankalpam/desha.py`).
- **Profile sync across devices.** Today it is in localStorage only.
- **Audio** for mantras, which needs a priest recording.

## Ritual expert's review (2026-12-15)

Source: Jeeyar Educational Trust's *Sripathi Stutimala* (project files; typed
pages in `documents/book_Books_Sripathi_Stutimala_Telugu-1.md`, printed pp.22-41).
- [x] Panchapatra layout per the book's p.23 grid: arghya, padya, achamana in the
  middle row; snaniya toward the Lord; shuddhodaka on your side; pratigraha on
  your right. App graphics only, never the book's images. Seating stays
  "facing the Lord" by default, with "Lord on your left" (the book's p.29
  seat, at the Lord's right) as the option, and a note that it can be changed.
- [x] Spoons: arghya 1, padya 2, achamaniya 3 (p.33), replacing the family
  practice (padya 1, arghya 2). Rinse the uddharini once per offering (p.28 #13).
- [x] Arghya before padya (Stutimala p.33, acharya.org kramam,
  srivaishnavam.com, granthams.koyil.org); Nityanusandhanam and generic
  shodasopachara pooja put padya first.
- [x] Pratigraha note: an empty bowl whose water (with leftover patra water) is
  the theertham (p.28 #14, p.41).
- [x] Vedic svaras on Purusha Suktam, Sri Suktam, Narayanopanishat and
  Mantrapushpam, as the Nityanusthanam prints them (pp.114-140); none on the
  Vaishnava gayatris (the book prints none). Show/hide switch, default on
  (recitation box, Library text, reader settings, You tab). Places where the
  book differs from the reference: `documents/svara-notes.md` (for the reviewer).
- [x] Stutimala extras (user GO 2026-12-16):
  - Waking the Lord (pp.30-31) is its own pooja step after Shuddhi, before
    Achamanam: the 3 కౌసల్యా సుప్రజా verses, 3 claps (tap counter), open the
    door (Long adds the pasuram నాయగనాయ్…, p.30), remove the nirmalyam. The 3
    surrender verses on p.31 (అమర్యాదః…) were not asked for and are left out.
  - Naivedyam card, Long only (p.38): sprinkle + tulasi + surabhi mudra, the 3
    verses, ఓం ×3 with the mriga mudra. The mudras are described in words.
  - Card 16, Long only (pp.40-41): sattumurai with cues (chamaram: 2 Tiruppavai
    pasurams, each ×2, the reader counts 1/2, 2/2; harati: Pallandu), then the
    theertham pour (every patra into the pratigraha, animated), then the vazhi
    verses. The book pours into a separate big vessel; we reuse the pratigraha.
  - Full Vishnu Sahasranamam (p.113-130) in the Library only.
- [ ] Mudra pictures for surabhi (dhenu) and mriga (naivedyam card). Our SVG
  drawings (v1, v2, a 4-step surabhi sequence) didn't satisfy the user
  (2026-12-16); try again later, maybe with another image model. Wanted: the
  final pose by default plus an optional step-by-step view (hands together,
  join the 4 pairs, turn the tips down, final). Drafts in project files
  expert-review/stutimala-extras/.
- [ ] Acharya aradhana (Stutimala p.32): fold into the next implementation PR.
- [ ] Parivara namaskarams (pp.32-33, 36): checked, not asked for.

## Priest review

Everything ritual-text is unverified. Specifically:
- Sankalpam, Pravara, Achamanam, Pranayamam, pooja, Yajnopavita and Gayatri
  wording.
- Vishvamitra pravara and Bharadwaja pravara (web-sourced).
- Desha / place lines.
- The noon and evening viniyoga lines above, especially the evening
  upasthanam devata (సవితా vs వరుణ).
- The evening prashana యద్రాత్రియా, which is kept as printed.
