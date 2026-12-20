# Frontend

React + Vite + TypeScript web app, mobile-first. Consumes the backend's
`/v1/*` API only: no Panchangam or ritual logic lives here.

Screens: Today (guided practices), Library (each step and text alone), You (profile, settings, About, FAQ, Terms and Privacy). From 900 px wide, a top bar replaces the tab bar and guided practices show the step list on the left.

## Run it

Requires Node 20+. From this folder:

```
npm install
npm run dev        # http://localhost:5173, proxies /v1 to localhost:8000
```

Start the backend alongside it (from `../backend`):
`uv run uvicorn saarathi.api:app --reload`.

If the backend isn't running, book texts fall back to the bundled samples (with
an Offline badge) and the Sankalpam shows "couldn't fetch today's panchangam"
with Retry and Continue with blanks.

```
npm test           # vitest unit tests
npm run typecheck  # tsc
npm run lint       # ESLint (react-hooks rules)
npm run build      # production build to dist/
npm run gen:api    # regenerate src/api/schema.ts from the backend's OpenAPI schema
npm run gen:samples # regenerate src/api/sample-*.json from recorded provider fixtures
```

Run `npm run gen:api` whenever a backend response model changes, so the UI's
types can't drift from the API.

## How it's built

- `src/api/client.ts` is the only module that calls the backend. Every call
  returns `ok`, `invalid` (400, with the field), `rate_limited` (429) or
  `unavailable` (5xx, offline, timeout, bad body).
- `src/api/schema.ts` and `src/api/sample-*.json` are generated; don't edit
  them by hand. CI checks they match the backend.
- `public/sw.js` keeps book texts working offline; the Sankalpam is online only.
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
