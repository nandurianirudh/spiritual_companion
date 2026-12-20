"""Every error has one shape; bad input is a 400 before any provider call."""

import pytest
from fastapi.testclient import TestClient

from saarathi.api import app

client = TestClient(app)


def _error(r, status, param=None):
    assert r.status_code == status, r.text
    err = r.json()["error"]
    assert set(err) == {"code", "message", "param"} and err["message"]
    if param:
        assert err["param"] == param
    return err


@pytest.mark.parametrize(
    ("path", "params", "param"),
    [
        ("/v1/achamanam", {"lang": "fr"}, "lang"),
        ("/v1/patra", {"count": 3}, "count"),
        ("/v1/patra", {"count": "abc"}, "count"),
        ("/v1/sandhya", {"time": "midnight"}, "time"),
        ("/v1/texts/mangalam", {"length": "medium"}, "length"),
        ("/v1/pravara", {"gotra": "nope"}, "gotra"),
        ("/v1/pravara", {"gotra": "x" * 41}, "gotra"),
        ("/v1/sankalpam", {"purpose": "wedding"}, "purpose"),
        ("/v1/sankalpam", {"lat": 999, "lng": 78.4}, "lat"),
        ("/v1/sankalpam", {"lat": "nan", "lng": 78.4}, "lat"),
        ("/v1/sankalpam", {"lat": 17.3}, "lng"),
        ("/v1/sankalpam", {"tz": "Nope/Zone"}, "tz"),
        ("/v1/sankalpam", {"tz": "Nope/Zone", "date": "2026-08-29", "time": "06:00"}, "tz"),
        ("/v1/sankalpam", {"date": "0001-01-01", "time": "06:00"}, "date"),
        ("/v1/sankalpam", {"date": "2026-08-29", "time": "99:99"}, "time"),
        ("/v1/sankalpam", {"name": "x" * 81}, "name"),
        ("/v1/panchangam", {"date": "2026-13-01"}, "date"),
    ],
)
def test_bad_input_is_400_with_param(path, params, param, monkeypatch):
    from saarathi.panchangam import client as pc

    def no_network(*a, **k):
        raise AssertionError("provider must not be called for bad input")

    monkeypatch.setattr(pc, "_fetch_day", no_network)
    err = _error(client.get(path, params=params), 400, param)
    assert err["code"] == "invalid_param"


def test_unknown_text_and_route_are_404():
    assert _error(client.get("/v1/texts/nope"), 404, "text_id")["code"] == "not_found"
    assert _error(client.get("/v1/nothing"), 404)["code"] == "not_found"


def test_openapi_lists_errors_and_enums():
    spec = client.get("/openapi.json").json()
    sandhya = spec["paths"]["/v1/sandhya"]["get"]
    assert "400" in sandhya["responses"] and "422" not in sandhya["responses"]
    assert sandhya["operationId"] == "sandhya"
    time_param = next(p for p in sandhya["parameters"] if p["name"] == "time")
    assert time_param["schema"]["enum"] == ["pratah", "madhyahnika", "sayam"]
    assert "502" in spec["paths"]["/v1/sankalpam"]["get"]["responses"]
    assert "Sandhyavandanam" in {t for op in spec["paths"].values() for m in op.values() for t in m.get("tags", [])}


def test_unexpected_error_uses_the_error_shape() -> None:
    """Audit item 30: an unhandled exception is a 500 with the {error:{...}} body, not plain text."""
    from fastapi import FastAPI
    from fastapi.testclient import TestClient

    from saarathi.api.errors import install

    app = FastAPI()
    install(app)

    @app.get("/boom")
    def boom() -> None:
        raise RuntimeError("secret detail")

    r = TestClient(app, raise_server_exceptions=False).get("/boom")
    assert r.status_code == 500
    assert r.json() == {"error": {"code": "internal", "message": "Something went wrong on our side.", "param": None}}
