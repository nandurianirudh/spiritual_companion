# Frontend

React + Vite + TypeScript web app, mobile-first. Consumes the backend's
`/v1/*` API only: no Panchangam or ritual logic lives here.

Screens: **Sankalpam** (done). Pravara and Achamanam/Pranayamam are next.

## Run it

Requires Node 20+. From this folder:

```
npm install
npm run dev        # http://localhost:5173, proxies /v1 to localhost:8000
```

Start the backend alongside it (from `../backend`):
`uv run uvicorn saarathi.api:app --reload`.

If the backend isn't running, the screen still works: it shows a bundled
sample Sankalpam with a clear "Showing a sample" banner.

```
npm test           # vitest unit tests
npm run typecheck  # tsc
npm run build      # production build to dist/
npm run gen:api    # regenerate src/api/schema.ts from the backend's OpenAPI schema
```

Run `npm run gen:api` whenever a backend response model changes, so the UI's
types can't drift from the API.

## How it's built

- `src/api/client.ts` is the only module that calls the backend. It returns
  `live`, `sample` (backend unreachable, 5xx, timeout or bad response) or
  `error` (a 400, meaning bad input, which is never hidden behind the sample).
- `src/api/schema.ts` is generated; don't edit it by hand.
- `src/api/sample-sankalpam.json` is a real `build_sankalpam` output for
  2026-08-29 06:00 Hyderabad, in both scripts, so the sample's wording always
  matches the backend template. Regenerate it if the template changes.
- `src/sankalpam/` holds the screen, the highlighted text view and the
  Panchangam details grid. Highlighting only marks the 8 slot values the
  backend reports; it doesn't parse the ritual text.
- Styling is one plain CSS file with light/dark themes. Runtime deps are
  React and a self-hosted Telugu font, nothing else.

## Configuration

| Env var | Purpose |
| --- | --- |
| `VITE_API_URL` | Backend origin, if it's on a different domain. Leave unset when `/v1` is served from the same origin. Add the frontend's origin to the backend's `SAARATHI_CORS_ORIGINS` when it differs. |
| `VITE_USE_SAMPLE` | `1` to always show the sample without calling the API. |

## Deploying

The repo-root `vercel.json` deploys this site and the backend as one Vercel
project (Vercel Services): `/v1/*` goes to FastAPI, everything else here. It
also sets a strict Content-Security-Policy and other security headers.
