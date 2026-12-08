from fastapi.testclient import TestClient

from saarathi.api import app

client = TestClient(app)


def test_achamanam_steps_book_form():
    for lang in ("te", "en"):
        steps = client.get("/v1/achamanam", params={"lang": lang}).json()["steps"]
        assert [s["kind"] for s in steps] == ["sip"] * 3 + ["touch"] * 13
        touches = steps[3:]
        assert [(t["body_part"], t["side"]) for t in touches[:2]] == [("lips", "right"), ("lips", "left")]
        assert (touches[11]["body_part"], touches[12]["body_part"]) == ("heart", "head")  # Damodara, Vasudeva


def test_achamanam_steps_match_text():
    body = client.get("/v1/achamanam", params={"lang": "te"}).json()
    for s in body["steps"]:
        assert s["mantra"] in body["achamanam"]
    assert "గోకర్ణాకృతిలో" in body["achamanam"]


def test_pranayamam_phases():
    for lang in ("te", "en"):
        steps = client.get("/v1/pranayamam", params={"lang": lang}).json()["steps"]
        assert [p["phase"] for p in steps["phases"]] == ["puraka", "kumbhaka", "rechaka"]
        assert [p["open_nostril"] for p in steps["phases"]] == ["left", None, "right"]
        assert len(steps["viniyoga"]) == 8 and steps["mudra"]
