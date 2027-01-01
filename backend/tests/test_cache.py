"""Cache-Control policy: book texts are CDN-cached, errors and personal routes never are."""

import httpx
from fastapi.testclient import TestClient

from saarathi.api import app
from saarathi.api.cache import NO_STORE, STATIC_CACHE, cache_control_for

client = TestClient(app)

STATIC_ROUTES = (
    "/v1/practices?lang=te",
    "/v1/gotras",
    "/v1/achamanam?lang=en",
    "/v1/pranayamam?lang=te",
    "/v1/shuddhi?lang=te",
    "/v1/upacharas?lang=te",
    "/v1/texts?lang=te",
    "/v1/search-index?lang=te",
    "/v1/texts/purusha_suktam?lang=te&length=short",
    "/v1/patra?lang=te&count=2",
    "/v1/yajnopavita?lang=te",
    "/v1/gayatri?lang=te",
    "/v1/sandhya?lang=te&time=sayam&length=short",
)


def test_book_text_routes_are_cdn_cached():
    for path in STATIC_ROUTES:
        r = client.get(path)
        assert r.status_code == 200, path
        assert r.headers["cache-control"] == STATIC_CACHE, path


def test_static_cache_is_cdn_only_with_stale_while_revalidate():
    assert "s-maxage=86400" in STATIC_CACHE
    assert "stale-while-revalidate" in STATIC_CACHE
    assert "max-age=0," in STATIC_CACHE  # browsers revalidate, so a deploy shows at once


def test_errors_are_never_cached():
    for path in (
        "/v1/achamanam?lang=fr",  # 400
        "/v1/texts/nope?lang=te",  # 404
        "/v1/patra?lang=te&count=3",  # 400
        "/v1/patra?lang=te&count=abc",  # 422
        "/v1/sandhya?lang=te&time=midnight",  # 400
    ):
        r = client.get(path)
        assert r.status_code >= 400, path
        assert r.headers["cache-control"] == NO_STORE, path


def test_personal_routes_are_never_cached():
    r = client.get("/v1/pravara", params={"lang": "te", "gotra": "కౌశిక", "name": "అనిరుద్ధ"})
    assert r.status_code == 200
    assert r.headers["cache-control"] == NO_STORE


def test_sankalpam_is_never_cached(monkeypatch):
    from saarathi.api import place as route

    assert cache_control_for("GET", "/v1/sankalpam", 200) == NO_STORE

    def boom(*a, **k):
        raise httpx.ConnectError("down")

    monkeypatch.setattr(route, "get_panchangam", boom)
    r = client.get("/v1/sankalpam", params={"date": "2026-08-29", "time": "06:00"})
    assert r.status_code == 502
    assert r.headers["cache-control"] == NO_STORE


def test_unlisted_routes_keep_the_default():
    assert "cache-control" not in client.get("/health").headers
    assert cache_control_for("GET", "/openapi.json", 200) is None
