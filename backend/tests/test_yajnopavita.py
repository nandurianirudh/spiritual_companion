from fastapi.testclient import TestClient

from saarathi.api import app

client = TestClient(app)


def test_yajnopavita_te():
    r = client.get("/v1/yajnopavita", params={"lang": "te"})
    assert r.status_code == 200
    d = r.json()
    assert d["mantra"][0] == "యజ్ఞోపవీతం పరమం పవిత్రం"
    assert [v["body_part"] for v in d["viniyoga"]] == [None, "head", "nose", "heart", None]
    assert d["viniyoga"][1]["mantra"] == "పరబ్రహ్మ ఋషిః"
    assert set(d["thread_lines"]) == {"2", "3"}
    assert [c["count"] for c in d["thread_counts"]] == [1, 2, 3]
    assert len(d["when_to_change"]) == 8


def test_yajnopavita_en_is_iast_with_english_instructions():
    d = client.get("/v1/yajnopavita", params={"lang": "en"}).json()
    assert d["mantra"][0].startswith("yajñ")
    assert d["mantra_instruction"].startswith("Recite")


def test_gayatri():
    for lang in ("te", "en"):
        d = client.get("/v1/gayatri", params={"lang": lang}).json()
        assert d["count"] == 11
        assert len(d["mantra"]) == 3
        assert [a["body_part"] for a in d["avahana"]] == ["head", "nose", "heart", None]


def test_bad_lang():
    assert client.get("/v1/yajnopavita", params={"lang": "xx"}).status_code == 400
    assert client.get("/v1/gayatri", params={"lang": "xx"}).status_code == 400


def test_practice_steps():
    ps = client.get("/v1/practices", params={"lang": "te"}).json()["practices"]
    y = next(p for p in ps if p["id"] == "yajnopavita")
    assert y["steps"] == ["achamanam", "pranayamam", "sankalpam", "yajnopavita"]
