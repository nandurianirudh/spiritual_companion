"""Provider client: transition resolution, caching, retries and input checks,
against offline fixtures (tests/fixtures/README.md). One live check at the end."""

import copy
import json
import os
from pathlib import Path

import httpx
import pytest
import respx
from fastapi.testclient import TestClient

from saarathi.api import app
from saarathi.panchangam import client as pc
from saarathi.panchangam.inputs import InputError

FIXTURES = Path(__file__).parent / "fixtures"
DAYS = {p.stem.removeprefix("provider-"): json.loads(p.read_text()) for p in FIXTURES.glob("provider-*.json")}


@pytest.fixture(autouse=True)
def _fresh_cache():
    pc._fetch_day.cache_clear()
    yield
    pc._fetch_day.cache_clear()


def _serve(request: httpx.Request) -> httpx.Response:
    return httpx.Response(200, json=DAYS[request.url.params["date"]])


@pytest.fixture
def provider():
    with respx.mock(assert_all_called=False) as mock:
        route = mock.get(pc.BASE_URL).mock(side_effect=_serve)
        yield route


def _get(date="2026-08-29", time="06:00", lang="en", **kw):
    return pc.get_panchangam(date, 17.385, 78.486, city="Hyderabad", lang=lang, ritual_time=time, **kw)


def test_values_at_six_am(provider):
    p = _get()
    assert p.samvatsara == "Parabhava"
    assert (p.tithi, p.nakshatra, p.yoga, p.karana) == ("Pratipada", "Purva Bhadrapada", "Sukarma", "Kaulava")
    assert p.transitions["nakshatra"].end_time == "2026-08-30T03:42:06+05:30"
    assert provider.call_count == 3


def test_after_a_transition_uses_the_next_value(provider):
    p = _get(time="10:30")
    assert (p.tithi, p.yoga, p.karana) == ("Dwitiya", "Shula", "Garija")
    assert p.nakshatra == "Purva Bhadrapada"  # ends only at 03:42 next morning


def test_before_dawn_uses_the_previous_days_value(provider):
    # 30 Aug's own payload already shows Uttara Bhadrapada, but at 02:00 the
    # previous day's Purva Bhadrapada (until 03:42) is still current.
    assert _get("2026-08-30", "02:00").nakshatra == "Purva Bhadrapada"
    assert _get("2026-08-30", "04:00").nakshatra == "Uttara Bhadrapada"


def test_three_days_fetched_and_cached(provider):
    _get()
    _get(time="10:30")
    assert provider.call_count == 3
    dates = sorted(c.request.url.params["date"] for c in provider.calls)
    assert dates == ["2026-08-28", "2026-08-29", "2026-08-30"]


def test_cached_payloads_are_never_mutated(provider):
    _get()
    cached = pc._fetch_day("2026-08-29", 17.39, 78.49, "Asia/Kolkata", "en")
    assert cached == DAYS["2026-08-29"]
    snapshot = copy.deepcopy(cached)
    _get(time="10:30")
    _get("2026-08-30", "02:00")
    assert pc._fetch_day("2026-08-29", 17.39, 78.49, "Asia/Kolkata", "en") == snapshot


def test_coordinates_rounded_before_the_provider(provider):
    pc.get_panchangam("2026-08-29", 17.38512, 78.48634, city="", ritual_time="06:00")
    params = provider.calls[0].request.url.params
    assert (params["lat"], params["lng"]) == ("17.39", "78.49")


def test_retries_once_on_5xx():
    with respx.mock() as mock:
        responses = {}

        def flaky(request):
            d = request.url.params["date"]
            responses[d] = responses.get(d, 0) + 1
            return httpx.Response(503) if responses[d] == 1 else httpx.Response(200, json=DAYS[d])

        mock.get(pc.BASE_URL).mock(side_effect=flaky)
        assert _get().nakshatra == "Purva Bhadrapada"
        assert all(n == 2 for n in responses.values())


def test_provider_4xx_raises():
    with respx.mock() as mock:
        mock.get(pc.BASE_URL).mock(return_value=httpx.Response(403))
        with pytest.raises(httpx.HTTPStatusError):
            _get()


@pytest.mark.parametrize(
    ("kwargs", "param"),
    [
        ({"date": "2026-02-30"}, "date"),
        ({"date": "2026W356"}, "date"),
        ({"date": "0001-01-01"}, "date"),
        ({"time": "99:99"}, "time"),
        ({"time": "6am"}, "time"),
        ({"tz": "Nope/Zone"}, "tz"),
    ],
)
def test_bad_input_never_reaches_the_provider(provider, kwargs, param):
    with pytest.raises(InputError) as e:
        _get(**kwargs)
    assert e.value.param == param
    assert provider.call_count == 0


def test_api_end_to_end_with_fixtures(provider):
    c = TestClient(app)
    r = c.get("/v1/sankalpam", params={"date": "2026-08-29", "time": "06:00", "lat": 17.385, "lng": 78.486})
    assert r.status_code == 200
    body = r.json()
    assert body["location_default"] is False
    assert body["panchangam"]["samvatsara"] == "పరాభవ"
    r = c.get("/v1/panchangam", params={"date": "2026-08-29", "time": "06:00", "lang": "en"})
    assert r.json()["panchangam"]["sunrise"] == "2026-08-29T06:03:07+05:30"
    assert r.json()["location_default"] is True


@pytest.mark.skipif(not os.environ.get("SAARATHI_RUN_LIVE_API_TESTS"), reason="hits the real provider")
def test_live_parabhava():
    # The case that got VedicOrbit rejected (it said "Raudra").
    p = pc.get_panchangam("2026-08-29", 17.385, 78.486, city="Hyderabad", lang="en", ritual_time="06:00")
    assert p.samvatsara == "Parabhava"
