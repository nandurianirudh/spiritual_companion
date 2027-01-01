"""HTTP cache policy for the API: one place that decides the Cache-Control header.

Book texts (achamanam, upacharas, sandhya, texts, ...) change only when we deploy, and
Vercel purges its CDN cache on every deploy, so the CDN may keep them for a day and keep
serving the old copy for another day while it refetches in the background. Browsers get
max-age=0 so a new deploy shows up on the next load.

Never cached (no-store):
- any error response (4xx/5xx), so a bad or failed answer is never replayed;
- /v1/sankalpam and /v1/panchangam: depend on the provider, the clock, location (and name, gotra);
- /v1/pravara: its URL carries the person's name and gotra.
Paths not listed here (/health, /docs, /openapi.json) keep the platform default.
"""

from __future__ import annotations

import re

from starlette.types import ASGIApp, Message, Receive, Scope, Send

# Day-long CDN cache; serve stale for another day while revalidating.
STATIC_CACHE = "public, max-age=0, s-maxage=86400, stale-while-revalidate=86400"
NO_STORE = "no-store"

# Responses that are a pure function of the path + query (book text only, no personal data).
CACHEABLE = re.compile(
    r"^/v1/(practices|gotras|achamanam|pranayamam|shuddhi|waking|upacharas|texts(/[^/]+)?|search-index"
    r"|patra|yajnopavita|gayatri|sandhya)$"
)
# Personal or time-dependent: never stored by the CDN or the browser.
PERSONAL = re.compile(r"^/v1/(sankalpam|panchangam|pravara)$")


def cache_control_for(method: str, path: str, status: int) -> str | None:
    """Cache-Control value for a response, or None to leave the default."""
    if status >= 400:
        return NO_STORE
    if PERSONAL.match(path):
        return NO_STORE
    if method in ("GET", "HEAD") and status == 200 and CACHEABLE.match(path):
        return STATIC_CACHE
    return None


class CacheControlMiddleware:
    """Pure ASGI middleware that sets Cache-Control from `cache_control_for`."""

    def __init__(self, app: ASGIApp) -> None:
        self.app = app

    async def __call__(self, scope: Scope, receive: Receive, send: Send) -> None:
        if scope["type"] != "http":
            await self.app(scope, receive, send)
            return

        async def send_with_header(message: Message) -> None:
            if message["type"] == "http.response.start":
                value = cache_control_for(scope["method"], scope["path"], message["status"])
                if value is not None:
                    headers = [(k, v) for k, v in message.get("headers", []) if k.lower() != b"cache-control"]
                    headers.append((b"cache-control", value.encode()))
                    message = {**message, "headers": headers}
            await send(message)

        await self.app(scope, receive, send_with_header)
