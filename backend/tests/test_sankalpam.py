import json
from pathlib import Path

import pytest
from fastapi.testclient import TestClient

from saarathi.api import app
from saarathi.panchangam.schema import Panchangam
from saarathi.rituals.sankalpam.desha import DEFAULT, nearest_region
from saarathi.rituals.sankalpam.forms import slot_forms, vara_form
from saarathi.rituals.sankalpam.rules import resolve_sankalpam

SAMPLE = json.loads((Path(__file__).parents[2] / "frontend/src/api/sample-sankalpam.json").read_text())


def pan(lang: str, **over) -> Panchangam:
    data = {**SAMPLE[lang]["panchangam"], **over}
    return Panchangam(**data)


def test_no_doubled_endings_te():
    text = resolve_sankalpam(pan("te"), lang="te").text
    for doubled in ("ఋతువు ఋతౌ", "వారం వాసరే", "పక్షం పక్షే", "అయనం అయనే", "శ్రావణం మాసే"):
        assert doubled not in text
    assert "దక్షిణాయనే శరద్ ఋతౌ శ్రావణ మాసే కృష్ణ పక్షే" in text
    assert "మంద వాసరే" in text


def test_no_doubled_endings_en():
    text = resolve_sankalpam(pan("en"), lang="en").text
    assert "(Autumn)" not in text and "Paksha pakṣē" not in text and "Saturday" not in text
    assert "dakṣiṇāyanē Sharada ṛtau" in text and "manda vāsarē" in text


@pytest.mark.parametrize(
    "value,lang,expected",
    [("మంగళవారం", "te", "భౌమ"), ("Tuesday", "en", "bhauma"), ("ఆదివారం", "te", "భాను"), ("Friday", "en", "bhṛgu")],
)
def test_customary_weekdays(value, lang, expected):
    assert vara_form(value, lang) == expected


def test_slots_are_substrings_in_order():
    r = resolve_sankalpam(pan("te"), lang="te")
    cursor = 0
    for v in r.slots.values():
        at = r.text.index(v, cursor)
        cursor = at + len(v)


def test_desha_snaps_to_curated_place():
    assert nearest_region(17.40, 78.50).id == "hyderabad"
    assert nearest_region(16.59, 80.83).id == "tempalle"
    assert nearest_region(28.61, 77.21) is DEFAULT  # Delhi: book wording
    assert nearest_region(40.52, -74.41) is DEFAULT  # abroad: book wording


def test_desha_wording():
    hyd = resolve_sankalpam(pan("te"), lang="te").text
    assert "శ్రీరంగస్య ఉత్తర దిక్ప్రదేశే, కృష్ణాగోదావర్యోర్మధ్యదేశే" in hyd
    blr = pan("te", location={"city": "B", "latitude": 12.97, "longitude": 77.59, "timezone": "Asia/Kolkata"})
    assert "శ్రీరంగస్య వాయవ్య దిక్ప్రదేశే, కృష్ణాకావేర్యోర్మధ్యదేశే" in resolve_sankalpam(blr, lang="te").text
    far = pan("te", location={"city": "D", "latitude": 28.6, "longitude": 77.2, "timezone": "Asia/Kolkata"})
    assert "గంగాకావేర్యోర్మధ్యదేశే" in resolve_sankalpam(far, lang="te").text


def test_purpose_closings():
    p = pan("te")
    sandhya = resolve_sankalpam(p, lang="te", purpose="sandhya_sayam", name="అనిరుద్ధ", gotra="కౌశిక").text
    assert sandhya.endswith("భగవద్భాగవతాచార్య కైంకర్యరూపేణ సాయం సంధ్యావందనం కరిష్యే.")
    assert "నామధేయస్య" not in sandhya  # nitya karma: no name

    yaj = resolve_sankalpam(p, lang="te", purpose="yajnopavita", name="అనిరుద్ధ", gotra="Kaushika").text
    assert "శ్రీమాన్ కౌశిక గోత్రోద్భవస్య అనిరుద్ధ నామధేయస్య, శ్రౌతస్మార్త" in yaj
    assert "క్షేమ" not in yaj

    pooja = resolve_sankalpam(p, lang="te", purpose="pooja").text
    assert "శ్రీమాన్ ____ గోత్రోద్భవస్య ____ నామధేయస్య" in pooja
    assert pooja.endswith("షోడశోపచార పూజాం కరిష్యే.")


def test_bad_purpose_raises():
    with pytest.raises(ValueError):
        resolve_sankalpam(pan("te"), purpose="nope")


def test_api_purpose_and_slots(monkeypatch):
    from saarathi.api import place as route

    monkeypatch.setattr(route, "get_panchangam", lambda *a, lang="te", **k: pan(lang))
    client = TestClient(app)
    r = client.get("/v1/sankalpam", params={"purpose": "pooja", "name": "అనిరుద్ధ", "gotra": "కౌశిక"})
    body = r.json()
    assert r.status_code == 200
    assert body["slots"]["name"] == "అనిరుద్ధ" and body["slots"]["vara"] == "మంద"
    assert body["desha"] == {"region_id": "hyderabad", "label": "Hyderabad", "needs_review": False}
    assert client.get("/v1/sankalpam", params={"purpose": "x"}).status_code == 400


def test_slot_forms_keep_unknown_values():
    p = pan("te", vara="రహస్యవారం")
    assert slot_forms(p, "te")["vara"] == "రహస్య"



def _fixture_panchangam(lang: str) -> Panchangam:
    from typing import Any
    from unittest import mock

    from saarathi.panchangam import client as pc

    fixtures = Path(__file__).parent / "fixtures"

    def day(date: str, *_: object) -> dict[str, Any]:
        data: dict[str, Any] = json.loads((fixtures / f"provider-{date}.json").read_text())
        return data

    with mock.patch.object(pc, "_fetch_day", day):
        return pc.get_panchangam("2026-08-29", 17.385, 78.486, city="Hyderabad", lang=lang, ritual_time="06:00")


def test_en_slots_are_iast_of_the_telugu() -> None:
    """Audit item 12: the en Sankalpam says śarad ṛtau, not "Sharada ṛtau"."""
    te = _fixture_panchangam("te")
    en = _fixture_panchangam("en")
    slots = resolve_sankalpam(en, lang="en", te_panchangam=te).slots
    assert slots["ritu"] == "śarad"
    assert slots["paksha"] == "kṛṣṇa"
    assert slots["masa"] == "śrāvaṇa"
    assert slots["vara"] == "manda"
    assert "Sharada" not in resolve_sankalpam(en, lang="en", te_panchangam=te).text


def test_en_slots_fall_back_to_provider_names() -> None:
    en = _fixture_panchangam("en")
    assert resolve_sankalpam(en, lang="en").slots["ritu"] == "Sharada"
