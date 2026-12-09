# Provider fixtures

`provider-2026-08-29.json` follows the response shape captured live from
telugupanchangam.app for 2026-08-29, Hyderabad (see `panchangam/client.py`'s
docstring). Its values and `endsAt` times are the real ones (they match
`frontend/src/api/sample-sankalpam.json`): Parabhava, Pratipada until
09:57, Purva Bhadrapada until 2026-08-30T03:42, Sukarma until 06:35.

The neighbouring days (08-28, 08-30, 08-31) are made consistent with those
transitions so the prev/current/next resolution can be tested offline; their
own end times are illustrative, not captured. The live check is
`test_live_parabhava` (run with `SAARATHI_RUN_LIVE_API_TESTS=1`).
