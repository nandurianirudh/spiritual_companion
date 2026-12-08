import pytest
from fastapi.testclient import TestClient

from saarathi.api import app

client = TestClient(app)


@pytest.mark.parametrize("lang", ["te", "en"])
def test_patra_layouts(lang):
    five = client.get("/v1/patra", params={"lang": lang, "count": 5}).json()
    assert [(v["id"], v["position"]) for v in five["vessels"]] == [
        ("arghyam", "near_right"),
        ("padyam", "near_left"),
        ("achamaniyam", "far_left"),
        ("snaniyam", "far_right"),
        ("shuddhodakam", "centre"),
        ("pratigraha", "toward_lord"),
    ]
    two = client.get("/v1/patra", params={"lang": lang, "count": 2}).json()
    assert [v["id"] for v in two["vessels"]] == ["pooja_jalam", "pratigraha"]
    assert all(v["name"] and v["use"] for v in five["vessels"] + two["vessels"])


def test_patra_bad_params():
    assert client.get("/v1/patra", params={"count": 3}).status_code == 400
    assert client.get("/v1/patra", params={"lang": "xx"}).status_code == 400


WATER_WORDS = ("పాద్య", "అర్ఘ్య", "చమనీయ", "మధుపర్క", "స్నానం ॥", "పానీయ")


def test_every_water_line_has_a_patra_and_dry_lines_none():
    ups = client.get("/v1/upacharas").json()["upacharas"]
    tagged = {}
    for u in ups:
        for it in u["items"]:
            if it["type"] != "offering":
                continue
            line = " ".join(it["lines"])
            water = any(w in line for w in WATER_WORDS) and "స్నానాసనం" not in line
            assert (it["patra"] is not None) == water, line
            if it["patra"]:
                tagged[line] = (it["patra"]["source"], it["patra"]["target"])
                spoons = {"arghyam": 2, "padyam": 1, "achamaniyam": 3, "snaniyam": 1}[it["patra"]["source"]]
                assert it["patra"]["times"] == spoons, line
    assert tagged["మధుపర్కం సమర్పయామి ॥"] == ("snaniyam", "pratigraha")
    assert tagged["స్నానం ॥"] == ("snaniyam", "lord")
    assert tagged["పాదయోః పాద్యం సమర్పయామి ॥"] == ("padyam", "pratigraha")
    assert tagged["మధ్యే మధ్యే పానీయం సమర్పయామి ॥"] == ("snaniyam", "pratigraha")
