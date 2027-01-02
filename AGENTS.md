# AGENTS.md

Guidance for coding agents (Claude Code, Codex and others) working in this repository.
`CLAUDE.md` only points here.

## Project

Personal spiritual companion app. MVP is a **Sankalpam generator** driven by
accurate Telugu Panchangam data. Full product direction, data requirements,
and API evaluation are in `documents/Personal_Spiritual_App_Agreements.docx` — read
it before making architectural changes. `Sandhyavandanam.pdf` is the source
ritual text the Sankalpam wording/slots are transcribed from.

All code lives under `backend/` and `frontend/`. The repo root holds only `README.md`,
`CHANGELOG.md`, this file, `CLAUDE.md` (a pointer here), `LICENSE` (all rights reserved; no
open-source license, user decision 2026-12-09), `vercel.json` and `documents/`. Keep it that way;
don't scatter code at the root.

Public credit is **Nanduri VPS Anirudh** (also known as Anirudh Nanduri or Nanduri Anirudh;
Telugu: నండూరి వి. పి. ఎస్. అనిరుధ్). Contact is LinkedIn only
(https://www.linkedin.com/in/anirudh-nanduri): never add an email address anywhere (code, pages,
docs, metadata). Record user-facing changes in `CHANGELOG.md`.

`vercel.json` is the one deliberate exception: it deploys both apps as one
Vercel project using Vercel Services. `/v1/*`, `/health`, `/docs` and
`/openapi.json` go to the FastAPI service in `backend/` (entrypoint
`vercel_app:app`, a shim that re-exports `saarathi.api:app` because Vercel
resolves entrypoints to files and doesn't know the src/ layout; also set under
`[tool.vercel]` in `pyproject.toml`); every
other path goes to the Vite site in `frontend/`. Same origin, so no CORS or
`VITE_API_URL` is needed in that deployment. Production is
https://saarathi.nandurianirudh.com (DNS: CNAME in Cloudflare, DNS only); the old
`spiritual-companion-two.vercel.app` 308-redirects there via `vercel.json`'s `redirects`. There is no Docker setup (removed
2026-12-09 by user decision); run locally with uv and npm.

`documents/BACKLOG.md` is the to-do list, the planned work and the user's
decisions. Read it before starting a feature, and update it when a decision
or item changes.

`documents/` holds the other source PDFs, including
`book_Books_sandhyavandhanam.pdf` — a separate print edition (Jeeyar
Educational Trust, 2001) that backs Achamanam/Pranayamam (see below).
`documents/book_Books_sandhyavandhanam.md` is a faithful, verbatim Telugu
transcription of that entire 107-page scanned book (no text layer in the
PDF, so it was vision-transcribed page by page) — a document conversion,
not a ritual-template feature; regenerate it by re-rendering the PDF's
pages and re-transcribing if it ever needs updating.
`documents/book_Books_Sripathi_Stutimala_Telugu-1.md` is the same kind of
transcription of the Jeeyar Educational Trust's *Sripathi Stutimala* (488pp; the
PDF stays out of the repo, user decision 2026-12-15); the whole scan, printed
pp.1-481 (the scan lacks pp.332-333, 428-429 and 482).

## Commands

Run everything from `backend/` (uv-managed, Python 3.13):

```
uv sync                              # install/update deps from pyproject.toml + uv.lock
uv add <package>                     # add a runtime dependency
uv add --dev <package>               # add a dev-only dependency
uv run pytest -q                     # run tests
uv run pytest tests/test_sankalpam.py::test_en_slots_are_iast_of_the_telugu  # single test
uv run saarathi --date 2026-08-29 --lat 17.385 --lng 78.486 --city Hyderabad --time 06:00  # run CLI
uv run uvicorn saarathi.api:app --reload  # run the FastAPI service locally
uv run ruff check src tests scripts  # lint
uv run mypy                          # types
```

Live-API regression tests (hit the real TeluguPanchangam.app endpoint, skipped by default):
```
SAARATHI_RUN_LIVE_API_TESTS=1 uv run pytest -q
```

Never run `pip install` or manage a venv by hand — `uv` owns
`pyproject.toml`/`uv.lock`/`.venv` for this project.

## Architecture

Pipeline (see agreement doc section 7 for the full diagram):

```
saarathi.panchangam.client.fetch_with_transitions -> 3 cached calls to TeluguPanchangam.app
saarathi.panchangam.client.normalize -> raw JSON, resolved for ritual_dt -> saarathi.panchangam.schema.Panchangam
saarathi.rituals.sankalpam.rules.build_sankalpam -> Panchangam -> filled Sankalpam text
saarathi.rituals.sankalpam.template  -> fixed Telugu wording + slot list (transcribed from PDF p.8)
saarathi.cli / saarathi.api  -> Typer CLI and FastAPI entry points, both call the same two functions above
```

Key rule: nothing outside `panchangam/client.py` should touch the provider's
raw JSON shape. Everything downstream (rules engine, template filler, future
FastAPI layer, future LangGraph nodes) depends only on the canonical
`Panchangam` pydantic model in `panchangam/schema.py`. If the provider's
actual response shape differs from what `normalize()` assumes, fix the
mapping in `normalize()` only — the schema and everything downstream should
not need to change.

### Provider caveat

`client.normalize()`'s field mapping is confirmed against a real captured
payload (2026-08-29, Hyderabad — `client.py`'s module docstring has the full
shape). If the provider changes its response shape, hit the live API again
and fix the mapping in `normalize()` only.

Regression check: `samvatsara == "Parabhava"` for 2026-08-29/Hyderabad — this
is the specific case that got VedicOrbit rejected as a provider (it returned
the wrong value, "Raudra", for that date/location).

### Ritual-time transitions and caching

Tithi/nakshatra/yoga/karana can change mid-day, and a date's own values in
the API are anchored to something like sunrise, not midnight — confirmed by
testing against live data: 2026-08-29's nakshatra doesn't end until
2026-08-30T03:42, yet 2026-08-30's own payload already shows the *next*
nakshatra, even for a ritual time of 02:00 that date. So resolving "what's
correct at this ritual time" requires checking the **previous**, **current**,
and **next** day's payload — not just current vs. next. See `client.py`'s
module docstring for the full reasoning and the upstream GitHub doc this is
based on (`suhasatluri/telugu-panchangam-app`, `API.md`).

`_fetch_day()` is `@lru_cache`'d on `(date, lat, lng, tz, lang)` — a given
combination is deterministic and never changes, so the cache never expires
for the life of the process. `fetch_with_transitions()` always fetches 3 days
per call, but repeat calls for the same day reuse the cache instead of
re-hitting the API. Cached payloads are shared dicts — never mutate one in
place; build new dicts instead (see how `fetch_with_transitions` merges
prev/next data without touching the cached originals).

### Sankalpam template

`rituals/sankalpam/template.py` separates fixed wording from the 8 dynamic slots
(samvatsara, ayana, ritu, masa, paksha, tithi, vara, nakshatra) per the
agreement doc's canonical schema — these field names are shared 1:1 between
`Panchangam` and the template slots. The wording itself is OCR-transcribed
from the source PDF and not yet verified against a priest/authoritative
source — flag this if editing ritual text.

Beyond the 8 Panchangam slots the template has three more, each from its own module:
`forms.py` reshapes provider values first (strips "ఋతువు"/"వారం"/"పక్షం"/"(Autumn)" so
endings aren't doubled; customary weekday names from the book, printed p.94, e.g.
"భౌమ వాసరే"; ayana as one compound "దక్షిణాయనే"). `desha.py` fills `{direction}`/`{rivers}`
from a curated table (Srirangam anchor), snapping to the nearest curated place within
150 km, else the book's own wording. `purpose.py` fills `{closing}` per practice
(`sandhya_pratah|sandhya_madhyahnika|sandhya_sayam|yajnopavita|pooja`; name + gotra only
for the last two). `resolve_sankalpam()` returns the text plus `slots` (exact strings
inserted, which the UI highlights) and the matched region.

`build_sankalpam(panchangam, lang="te")` picks between `SANKALPAM_TEMPLATE`
(Telugu) and `SANKALPAM_TEMPLATE_EN` (IAST-romanized) — the `en` side is a
transliteration of the identical wording, never a semantic translation.
Slot values come out in the matching script for free: `client.get_panchangam`
already accepts `lang` and picks `section[lang]` per anga (in `client.py`),
so passing `lang="en"` end to end needs no extra plumbing there.

### Pravara

`rituals/pravara/rules.py`'s `build_pravara(gotra, *, sutra=None, shakha=None,
name=None, lang="te")` fills `rituals/pravara/template.py`'s fixed template from
gotra data looked up in `rituals/pravara/data.py`. Unlike Sankalpam, Pravara's slot
values (rishi names, gotra label, descriptor) are hardcoded local data, not
provider data — so `rituals/pravara/data.py` keys every one of those by `lang` too
(`GOTRA_PRAVARAS`, `GOTRA_LABELS`, `DESCRIPTOR_BY_RISHI_COUNT`), the same
te/en split as the Sankalpam template.

`gotra` itself is looked up by either script via `resolve_gotra()`, which
resolves through `GOTRA_ALIASES` — an index *derived* from `GOTRA_NAMES`
(casefolded name -> canonical Telugu key), not hand-maintained, so it can't
drift when a gotra is added. The canonical key stored everywhere else
(`GOTRA_PRAVARAS`, `GOTRA_LABELS`) stays Telugu-script regardless of `lang`.

Seven gotras have pravara data (Kaushika, Bharadwaja, Kaundinya, Vishwamitra,
Kashyapa, Srivatsa, Atreya); sources per gotra are in `data.py`'s docstring.
`GET /v1/gotras` lists them for the Profile dropdown, and `EXTRA_ALIASES`
accepts common alternate spellings (Kausika, Koundinya, Athreya, ...).

Same "OCR-transcribed, not priest-verified" caveat as the Sankalpam template
applies to both the `te` and `en` Pravara wording — doubly so for the
Bharadwaja gotra data, which (per `rituals/pravara/data.py`'s docstring) came from
web references rather than the source PDF.

### Achamanam / Pranayamam

`rituals/achamanam/` and `rituals/pranayamam/` (mirroring `rituals/pravara/`'s three-file shape)
hold two more fixed ritual texts, sourced from a *different* print edition
— `documents/book_Books_sandhyavandhanam.pdf` (pp.4-6 and pp.6-7
respectively), not the `Sandhyavandanam.pdf` that backs Sankalpam/Pravara.
Unlike Sankalpam/Pravara, these have **zero dynamic slots** — `build_achamanam(lang="te")`/
`build_pranayamam(lang="te")` just return the matching fixed
`*_TEMPLATES[lang]` string, no slot-filling.

Both texts mix spoken mantra lines (ఓం...నమః) with physical gesture
instructions for the practitioner ("- చూపుడు వ్రేలు, బ్రొటన వ్రేలితో పెదవి
కుడివైపు" = touch the right side of the lips with index+thumb) — the
output includes both, by design; this is a step-by-step ritual guide, not
a slot-filled sentence.

Both endpoints also return `steps` for the guided UI (`rituals/*/steps.py`):
Achamanam is the book's 13-name form (user decision; not the Sri Vaishnava
12-name form), with `body_part`/`side`/`fingers` ids shared with the
frontend's `src/guide/BodyDiagram.tsx` and `HandPose.tsx` (original SVG,
mirror view: the practitioner's right is on screen right). Pranayamam steps
are viniyoga lines (with body part), the nose-holding mudra, and the three
breath phases with their lines and open nostril; `BreathCard.tsx` is
tap-to-advance by default with an optional timed 1:4:2 mode.

**Deliberate exception to the te/en convention below:** in these two
modules' `en` templates, mantra lines stay IAST transliteration but
instruction lines are actual English translation (not transliterated
Telugu prose) — an English reader needs the stage directions to mean
something, not just sound like something. Every other feature in this
project follows the transliteration-only rule; don't extend this
exception without a reason as deliberate as this one.

### Shodasopachara pooja, recitation texts, Shuddhi

Source: `documents/nityanusthanam_230312_184928.pdf` (Mumukshujana Mahapeetham
Nityanusandhanam; PDF page == printed page; its text layer is garbage, so
texts were typed from page images). `rituals/texts/corpus/<id>.py` holds one
`TEXT` per recitation (suktams, mangalam, mantrapushpam, ashtottarams, songs);
`corpus/README.md` documents the format and the `@s` / `@short` Short-version
markers. `rituals/texts/rules.py` parses them; `en` is generated IAST via
`core/translit.py` (indic-transliteration, ISO 15919). Purusha Suktam, Sri Suktam,
Narayanopanishat and Mantrapushpam carry the book's Vedic svara marks (U+0952/0951/1CDA;
in `en` the Latin look-alikes U+0331/030D/030E), flagged `has_svara`; the UI can hide them
(`svaras` in `src/pooja/readerPrefs.ts`, `stripSvara` in `recite.ts`). Recitation text size is one
saved step (`size` in `readerPrefs.ts`, అ− అ అ+ అ++), set in Settings, the అఅ button on Library
texts (`src/ui/TextSize.tsx`) or the reader's A−/A+; `AppHeader` puts it on `<html>` as
`--verse-scale`, which only recitation font sizes multiply by. Book-vs-reference
differences for the reviewer: `documents/svara-notes.md`.
`GET /v1/texts` lists them, `GET /v1/texts/{id}?lang&length=short|long` returns verses.
A text's `book` (`SOURCES` in `texts/data.py`) is the Nityanusthanam, the Sripathi
Stutimala or Bhajana Keertanalu (`bhajanakeertnalu.pdf`; the Library's Sankirtanalu, ids `sk_*`,
whose first verse is the pallavi: the read-along pins it on top and drops the ॥…॥ cue). Corpus markers `@cue <id>` (stage direction + icon id, returned in `notes`;
mudras are described in words, drawings are a backlog item) and `@x<n>` (say it n times, `repeats`;
the reader counts 1/n before moving on) are in `corpus/README.md`.
The Library search is on the device: `GET /v1/search-index?lang` (both titles and every Long verse,
no svaras) is fetched once; `src/library/fold.ts` folds Telugu, IAST and plain English spellings to
one key and `search.ts` ranks titles, then the opening verse, then other verses, then typos. A text
is also found by its fixed number (`NUMBERS` in `texts/data.py`, the only place numbers live: a new
text takes the next free one; never renumber or reuse without the user) and by the first letters of
its name (nkv; `shortcut()` in `search.ts` makes the letters shown on rows and the text page). `src/library/recent.ts` keeps the recently opened list on the device. `#/library/text/<id>/<verse>` opens at a verse (Long count).
`rituals/waking/` (`GET /v1/waking`, Stutimala pp.30-31) is the pooja step after Shuddhi:
waking verses, 3 claps (tap counter), open the door (Long: Tiruppavai pasuram), remove the
nirmalyam (`src/steps/WakingStep.tsx`).

`rituals/upacharas/data.py` is the 16 upacharas (user-chosen Telugu grouping;
the book's smaller offerings are items inside a card, in book order), each item
an offering line (with or without the common formula) or a text id;
`GET /v1/upacharas`. `rituals/shuddhi/` is the prokshana verse from
book_Books_sandhyavandhanam (same te/en exception as Achamanam: English
instructions). The pooja practice's steps end in `upacharas`, which the UI
expands into 16 cards (`src/pooja/`). Recitations sit on the card in a scrolling box
(`RecitationBox` in `src/pooja/TextReader.tsx`); ⤢ grows it into the full-screen
read-along (`ReadAlong`: scroll, Skip/Next/Done, jump list, text size, wake lock) and ⤡
shrinks it back, carrying the verse both ways. Texts reach both as `ReadText`
(`src/pooja/recite.ts`). In Short mode the సమస్త పరివార… formula shows only on
card 1's first offering and on the last card (`showFormula` in `src/pooja/flow.ts`);
Long shows it before every offering, as the book does. Never add a text that isn't in the
user's books without showing it to them first. All of it is pending priest review.

### Panchapatra (vessel) setup and patra guide

Source: the Jeeyar Educational Trust's *Sripathi Stutimala* thiruvaradhana kramam
(printed pp.22-41, typed in `documents/book_Books_Sripathi_Stutimala_Telugu-1.md`;
the PDF is not in the repo), the ritual expert's review of 2026-12-15. `rituals/patra/data.py`:
5 patras laid out as the book's p.23 grid (arghya left, padya centre, achamaniya right
in the middle row; snaniya toward the Lord; shuddhodaka on your side; pratigraha on your
right; its water is the theertham), or 2 (pooja water + pratigraha, our adaptation).
`GET /v1/patra?count=5|2`. Water offerings in `rituals/upacharas/data.py` carry a patra
tag (`(id, "lord")` for abhishekam; madhuparkam = snaniya per granthams.koyil.org), arghya
before padya (book p.33); `/v1/upacharas` returns it as `patra`. The pooja's first step is
`patra` (`src/patra/PatraSetup.tsx`). On cards, `src/patra/PatraDiagram.tsx` draws the plate
(seating: facing the Lord, the default | Lord on your left, the book's seat; a hint says it
can be changed) and plays take → pour into the pratigraha (spoons: arghya 1, padya 2,
achamaniya and shuddhachamaniya 3, snaniya 1, with a k/N counter) → one rinse in
shuddhodaka per offering, in CSS (static under reduced motion); `moveFor()` maps a tag to
the 2-patra set. Card 16's `theertham` item (Long only, Stutimala p.41) has source `all`:
every vessel is poured into the pratigraha in turn (2 patras: the pooja water). Our own drawings only, never the book's images. Profile: `patras`,
`seating`, `patraGuide` (also chosen on the start screen).

### Yajnopavita dharana

`rituals/yajnopavita/` (texts from book_Books_sandhyavandhanam Q&A pp.38-45, plus
user-approved additions listed in its `data.py` docstring: rishi line, 2nd/3rd thread
line, achamanam + Gayatri ×11 after each thread, how to hold) and `rituals/gayatri/`
(book pp.15-16; Long adds the avahana touches and సంపూర్ణమ్). `GET /v1/yajnopavita`,
`GET /v1/gayatri`. The practice's last step `yajnopavita` is expanded by the UI
(`buildSlots` in `src/pooja/flow.ts`) per thread into dharana → achamanam → gayatri,
then `remove_old` (no visarjana mantra: the book says it isn't shishtachara).
Thread count is `profile.threads` (1|2|3), chosen on the start screen. Same te/en
exception as Achamanam: English instructions. Pending priest review.

### Sandhyavandanam main part

`rituals/sandhya/` holds book steps 6-24 (marjanam … samarpanam, printed pp.9-25,
typed from page images) for `pratah|madhyahnika|sayam`; `GET /v1/sandhya?time&lang&length`
returns ordered steps. A step either carries its own `lines` or a `ref` to an existing
card (achamanam, pranayamam, gayatri, pravara) with `lines`/`after` around it. The
upasthanam's long hymn is in `hymn` (verses, one rik each), shown in the recitation box. The
chaturtha arghya is `conditional="late"` (UI decides from `late_after` + sunrise/sunset,
book Q40). Lines flagged `review` are web-sourced viniyogas (noon/evening), not in the
book. Short vs Long only changes the pranayamam-before-japa and ashtakshari counts
(3 vs 11). A step's `diagram` (and the noon line's `sun_mudra`) is drawn by
`src/sandhya/SandhyaDiagram.tsx` (first draft, user-approved). Decisions and status: `documents/BACKLOG.md`. Same te/en exception as Achamanam.

### Bilingual (te/en) convention — applies to every future ritual-text feature

Every ritual-text feature ships bilingual from the start, following the
Sankalpam/Pravara pattern above:
- Fixed wording lives in a `*_TEMPLATES = {"te": ..., "en": ...}` dict.
- Any hardcoded lookup data that reaches the output (names, labels,
  descriptors, defaults) is lang-keyed the same way.
- The `build_*()` function takes `lang: str = "te"` and raises `ValueError`
  on anything else.
- The API exposes `lang` as a query param, 400 on a bad value; the CLI gets
  a `--lang` option.
- The `en` side is always transliteration of the identical wording — never
  a semantic translation.
- Lookup keys (like `gotra`) stay canonical Telugu; add a derived alias
  index (see `GOTRA_ALIASES`) if the feature should also accept the English
  spelling as input.

### Layout

```
backend/src/saarathi/
  core/        shared helpers (lang.py: te/en validation — use validate_lang, don't re-check)
  panchangam/  provider client + canonical schema
  rituals/     one folder per ritual: template.py, rules.py (+ data.py)
  api/         main.py (app, CORS, /health), deps.py (Lang param), routers/<ritual>.py
  cli.py
backend/tests/
```
New ritual = new `rituals/<name>/` + new `api/routers/<name>.py` + one line in `api/main.py`.

### API

`api/` is a thin FastAPI wrapper — routes live at `/v1/<ritual>` (plus unversioned
`/health`) and call the same `get_panchangam`/`build_*` functions `cli.py` uses.
Don't duplicate pipeline logic into `api/`; add it to `panchangam`/`rituals`
and both entry points pick it up. `api/cache.py` sets Cache-Control: book-text
routes are CDN-cached for a day (purged on deploy), while `/v1/sankalpam`, `/v1/pravara` and
every error are `no-store`. Add a new static route to its `CACHEABLE` pattern. CORS allows the Vite dev origin by default;
set `SAARATHI_CORS_ORIGINS` (comma-separated) for deployed web origins.

Inputs are checked before any provider call (`panchangam/inputs.py`, raising
`InputError(param, message)`; `api/place.py` is the shared place dependency).
Every error has one shape, `{"error": {"code", "message", "param"}}` (`api/errors.py`):
400 for bad input (FastAPI's 422 is turned into 400 and removed from the schema),
404 for an unknown text id, 502 when the provider fails. Every route returns a
Pydantic model (`rituals/*/models.py`); closed sets (lang, length, purpose, sandhya
time, patra count) are Literal/enum types so they show in `schema.ts`.
`GET /v1/panchangam` returns the Panchangam alone (sunrise/sunset for the flow).

### Frontend (`frontend/`)

React + Vite + TypeScript (see `frontend/README.md` for commands). It
consumes `/v1/*` only and never reimplements Panchangam/ritual logic.
`src/api/client.ts` is the single API module; `src/api/schema.ts` is generated
from the backend's OpenAPI schema (`npm run gen:api`) — regenerate it when a
response model changes. The bundled `src/api/sample-*.json` are generated from
recorded provider fixtures (`npm run gen:samples`, i.e. `backend/scripts/gen_samples.py`);
CI fails if either is out of date. Every call goes through `request()`, which returns
`ok` / `invalid` (400, with the param) / `rate_limited` (429) / `unavailable`.
Book texts use `cachedGet`: a live or device-saved answer is kept for the session,
a fallback (bundled sample) never is, and `src/api/offline.ts` drives the header's
Offline badge. The Sankalpam never falls back to a sample: the UI offers Retry or
Continue with blanks (`SankalpamFailure.tsx`). `public/sw.js` is a hand-written
service worker: book texts are saved on the device after first use; `/v1/sankalpam`,
`/v1/panchangam` and `/v1/pravara` are never saved. Instead, `src/api/panchangamCache.ts` keeps live Panchangam
answers in localStorage, keyed by script/date/place (never name or gotra), valid until
1 minute before the first anga end or the next sunrise; `fetchSankalpam` reuses a built
text in memory for the same window. Errors and samples are never cached.
App shell: hash routes (`src/nav/route.ts`) with three bottom tabs: Home (route id `today`)
(practice cards from `GET /v1/practices`, each a guided flow of step ids in
`src/practices/PracticeFlow.tsx`), Library (each step alone, `src/steps/StepView.tsx`
maps step id -> component; listed in named groups by `src/library/groups.ts`: మూల విధులు ·
Building blocks, then recitations by kind, each row tagged with the practices that use it; a text opens plain, ▶ starts `ReadAlong` in `standalone` mode, place kept by `src/library/readPlace.ts`), You · మీరు (route `#/profile`, `src/profile/ProfileScreen.tsx`: collapsible Profile = name, gotra, place, saved with a button, and Settings = script, theme, default Short/Long, vessels, seating, patra guide, threads, ashtottaram, saved on tap; all in localStorage
via `src/profile/profile.ts`; never sent anywhere except as Sankalpam/Pravara
params; Profile links to About, `#/profile/about`, whose wording in `src/about/content.ts` is the user's own: don't change it without them). `src/ui/Footer.tsx` (© + About + LinkedIn, never GitHub) sits on Today and About. `src/ui/AppHeader.tsx` applies theme and script and shows nothing but the
Short/Long pill, only where a screen asks for it with `useLengthPill` (`src/ui/lengthPill.ts`:
practice flows, and a Library text with `has_short`), plus the Offline strip; never put theme/script
pills back in the header (user decision 2026-12-09). UI labels come from `src/ui/i18n.ts`.
A new practice is a row in `rituals/practices/data.py`; a new step is
a backend endpoint plus a case in `StepView`. Every flow moves card to card by buttons,
swipe and ← / → (`src/ui/swipe.ts`); mark anything a sideways drag must not trigger
(counters, the breath ring) `data-noswipe`, and an inner swiper `data-swipe-owner`.
The progress bar only shows progress; tapping it opens the step list sheet
(`src/ui/Sheet.tsx`). Modals use `src/ui/useDialog.ts` (focus in, Tab trapped, Esc
closes the innermost, focus back to the opener). UI strings come from `i18n.ts`
(`t()` for shared labels, `tx(lang, te, en)` for one-offs); nothing user-visible
stays English in Telugu mode. Tap targets are at least 44px.
Run from `frontend/`: `npm install`, `npm run dev` (proxies `/v1` to :8000),
`npm test`, `npm run typecheck`, `npm run lint`, `npm run build`. ESLint enforces the
react-hooks rules: don't disable `exhaustive-deps`. CI (`.github/workflows/ci.yml`)
runs all of these plus the backend's pytest, ruff and mypy.


## Added in 0.1.0 polish (2026-12-20)

- **Time zone.** `Profile.tz` (Settings; India/IST by default, common zones, then the full
  list). Every clock on screen is shown on that zone with a label (`zoneLabel`, `clockIn`). The
  Panchangam is still worked out at the place: the Library Sankalpam form takes the time on the
  user's clock and converts it with `convertClock` before the request. The backend keeps its IST
  defaults. Helpers and tests: `frontend/src/sankalpam/places.ts`.
- **English Sankalpam slots** are IAST of the Telugu Panchangam names (`iast_slot_forms` in
  `rituals/sankalpam/forms.py`); the router fetches the Telugu side for `lang=en` and falls back
  to the provider's English names if that fetch fails.
- **Laptop layout** (from 900 px, CSS only): `TopNav` replaces the tab bar, Library groups sit in
  two columns, and guided practices show `StepList` on the left (`.flow-split`).
- **About, FAQ, Terms.** Words live in `frontend/src/content/*.json` (FAQ: app questions, the
  Sandhyavandanam book's questions in its own numbering with page numbers, and the reference lists
  from the back of the book; one language at a time, English marked as an AI translation).
  `npm run build` also runs `scripts/prerender.mjs`, which writes plain HTML copies to
  `dist/about/`, `dist/faq/` and `dist/terms/` with structured data for search engines.
  `public/robots.txt` and `public/sitemap.xml` list them.
- **Offline.** `warmSamples()` loads the bundled copies once the service worker is ready; the
  Offline strip says when a text is the bundled copy (`useBundled`). The worker never caches
  `/docs`, `/openapi.json` or `/health`.
- **Errors.** Unhandled exceptions answer 500 with the usual `{error:{...}}` body.
