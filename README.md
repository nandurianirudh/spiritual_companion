# Saarathi

[![CI](https://github.com/nandurianirudh/spiritual_companion/actions/workflows/ci.yml/badge.svg)](https://github.com/nandurianirudh/spiritual_companion/actions/workflows/ci.yml)

**Daily rites, step by step.** Saarathi guides Sandhyavandanam, Yajnopavita dharana and
Shodashopachara pooja one step at a time, in Telugu or English, with the Sankalpam filled in from
today's Telugu Panchangam for your date, time and place.

Live at **https://saarathi.nandurianirudh.com** · [About](https://saarathi.nandurianirudh.com/about/) ·
[FAQ](https://saarathi.nandurianirudh.com/faq/) · [Terms and Privacy](https://saarathi.nandurianirudh.com/terms/)

![Saarathi](frontend/public/og-image.jpg)

## What it does

- **Guided practices.** Every step in order, with the text, what to do with your hands, and the
  step list to jump around. On a laptop the step list sits on the left.
- **Sankalpam from the live Panchangam.** Samvatsara, ayana, ritu, masa, paksha, tithi, vara and
  nakshatra for the exact ritual moment and place, including changes in the middle of the day.
- **Library.** Every part and recitation on its own, and a Sankalpam for any date, time and place.
- **Your clock.** Times show in India Standard Time unless you pick another time zone.
- **Works offline** once opened, and installs to the home screen like an app.
- **FAQ** with the Sandhyavandanam book's questions and answers (Jeeyar Educational Trust, 2001).
- **Private by design.** No account, no ads, no tracking. Name, gotra and place stay on your device.

## How it's built

| Part | Stack |
|---|---|
| `backend/` | Python 3.13, FastAPI, uv. Ritual templates, Panchangam client (TeluguPanchangam.app), API under `/v1`. |
| `frontend/` | React 19, Vite 8, TypeScript. Hash routes, service worker for offline use. |
| Hosting | One Vercel project with Vercel Services (`vercel.json`): `/v1`, `/health`, `/docs` go to the API, everything else to the site. |

Full architecture notes for contributors and coding agents are in [AGENTS.md](AGENTS.md). Changes
are listed in [CHANGELOG.md](CHANGELOG.md).

## Run it locally

Needs [uv](https://docs.astral.sh/uv/) and Node 20.19 or newer.

```
cd backend
uv sync
uv run uvicorn saarathi.api:app --reload      # API on http://localhost:8000 (docs at /docs)
```

```
cd frontend
npm install
npm run dev                                   # site on http://localhost:5173, proxies /v1 to :8000
```

The command line can build a Sankalpam without the site:

```
cd backend
uv run saarathi --date 2026-08-29 --lat 17.385 --lng 78.486 --city Hyderabad --time 06:00 --lang en
```

## Tests and checks

| Where | Command | Now |
|---|---|---|
| Backend tests | `uv run pytest -q` | 189 passed, 1 skipped (a live Panchangam check, run with `SAARATHI_RUN_LIVE_API_TESTS=1`) |
| Backend lint, format, types | `uv run ruff check src tests scripts`, `uv run ruff format --check src tests scripts`, `uv run mypy` | clean |
| Frontend tests | `npm test` | 112 passed in 18 files |
| Frontend types, lint, build | `npm run typecheck`, `npm run lint`, `npm run build` | clean |

CI runs all of these on every pull request, plus `pip-audit`, `npm audit`, and a check that
`frontend/src/api/schema.ts` and the bundled samples match the backend
(`npm run gen:api`, `npm run gen:samples`).

## Sources

- *Sandhyavandanam (Krishna Yajurveda)*, Jeeyar Educational Trust, Sitanagaram, August 2001.
  A Telugu transcription is in `documents/`.
- *Sripati Stutimala* and *Nityanusthanam* for the pooja and recitations.
- *Bhajana Keertanalu* for the Library's Sankirtanalu.
- Panchangam data from TeluguPanchangam.app.

The texts are still awaiting a priest's review. When in doubt, follow your acharya.

## Credits and license

Made by **Nanduri VPS Anirudh** (also known as Anirudh Nanduri or Nanduri Anirudh).
Suggestions and corrections: [LinkedIn](https://www.linkedin.com/in/anirudh-nanduri).

**Copyright © 2026 Nanduri VPS Anirudh. All rights reserved.** The code is public to read, but it
is not open source: no reuse without written permission. See [LICENSE](LICENSE).
