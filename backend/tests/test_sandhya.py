from fastapi.testclient import TestClient

from saarathi.api import app
from saarathi.rituals.sandhya.rules import build_sandhya as _build_sandhya


def build_sandhya(*a, **k):
    return _build_sandhya(*a, **k).model_dump()


client = TestClient(app)
TIMES = ("pratah", "madhyahnika", "sayam")


def step(d, sid):
    return next(x for x in d["steps"] if x["id"] == sid)


def _ids(d):
    return [s["id"] for s in d["steps"]]


def test_same_steps_for_every_time_and_lang():
    base = _ids(build_sandhya("pratah"))
    for t in TIMES:
        for lang in ("te", "en"):
            assert _ids(build_sandhya(t, lang=lang)) == base
    assert base[0] == "marjanam" and base[-1] == "samarpanam"


def test_time_variants():
    p, m, s = (build_sandhya(t) for t in TIMES)

    def step(d, sid):
        return next(x for x in d["steps"] if x["id"] == sid)

    assert "సూర్యశ్చ" in step(p, "prashana")["lines"][2]["text"]
    assert "ఆపః పునన్తు" in step(m, "prashana")["lines"][2]["text"]
    assert "అగ్నిశ్చ" in step(s, "prashana")["lines"][2]["text"]
    assert [step(d, "arghya")["facing"] for d in (p, m, s)] == ["east", "east", "west"]
    assert [step(d, "japa")["posture"] for d in (p, m, s)] == ["stand", "stand", "sit"]
    assert "మిత్రస్య" in str(step(p, "upasthanam")["hymn"])
    assert "ఆసత్యేన" in str(step(m, "upasthanam")["hymn"])
    assert "ఇమం మే వరుణ" in str(step(s, "upasthanam")["hymn"])
    dirs = [x["direction"] for x in step(s, "dig_namaskaram")["lines"] if x["direction"]]
    assert dirs[:4] == ["west", "north", "east", "south"]


def test_review_flags_only_on_web_sourced_viniyoga():
    for t, n in (("pratah", 0), ("madhyahnika", 2), ("sayam", 2)):
        steps = build_sandhya(t)["steps"]
        lines = [x for st in steps for x in st["lines"]] + [x for st in steps for v in st["hymn"] for x in v]
        flagged = [x for x in lines if x["review"]]
        assert len(flagged) == n


def test_short_long_counts():
    for length, n in (("short", 3), ("long", 11)):
        d = build_sandhya("pratah", length=length)
        st = {x["id"]: x for x in d["steps"]}
        assert st["pranayamam_japa"]["count"] == n
        assert st["japa"]["ashtakshari"]["count"] == n
        assert st["japa"]["count"] == 11


def test_en_mantras_iast_instructions_english():
    st = {x["id"]: x for x in build_sandhya("pratah", lang="en")["steps"]}
    assert st["arghya"]["mantra"][0]["text"].startswith("ōm")
    assert st["arghya"]["lines"][2]["text"].startswith("Touch water")


def test_api_and_errors():
    r = client.get("/v1/sandhya", params={"time": "sayam", "lang": "en", "length": "short"})
    assert r.status_code == 200
    assert r.json()["late_after"] == "sunset"
    assert client.get("/v1/sandhya", params={"time": "night"}).status_code == 400
    assert client.get("/v1/sandhya", params={"length": "x"}).status_code == 400
    assert client.get("/v1/sandhya", params={"lang": "xx"}).status_code == 400


def test_pravara_says_dasa_sharmaham_once():
    from saarathi.rituals.pravara.rules import build_pravara

    te = build_pravara("కౌశిక")
    assert te.endswith("కృష్ణమాచార్య దాస శర్మాహం అస్మి భో అభివాదయే॥")
    assert te.count("దాస") == 1
    assert "anirudh dāsa śarmāhaṁ" in build_pravara("Kaushika", name="anirudh", lang="en")


def test_practice_row():
    ps = client.get("/v1/practices", params={"lang": "te"}).json()["practices"]
    s = next(p for p in ps if p["id"] == "sandhyavandanam")
    assert s["steps"] == ["shuddhi", "achamanam", "pranayamam", "sankalpam", "sandhya"]


def test_upasthanam_hymn_is_verses_after_the_lead_in():
    for t, riks in (("pratah", 3), ("madhyahnika", 6), ("sayam", 5)):
        st = step(build_sandhya(t), "upasthanam")
        # Lead-in stays on the card: sankalpa line, the stand instruction, ఉత్తమే శిఖరే.
        assert "ఉత్తమే శిఖరే" in str(st["lines"])
        assert "ఋషిః" not in str(st["lines"])
        # Hymn: viniyoga, then one verse per rik.
        assert "ఋషిః" in st["hymn"][0][0]["text"]
        assert len(st["hymn"]) == 1 + riks
    noon = step(build_sandhya("madhyahnika"), "upasthanam")
    last = noon["hymn"][-1]
    assert last[0]["kind"] == "instruction" and last[0]["diagram"] == "sun_mudra"
    assert all(st["hymn"] == [] for st in build_sandhya("pratah")["steps"] if st["id"] != "upasthanam")
