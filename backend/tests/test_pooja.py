import pytest
from fastapi.testclient import TestClient

from saarathi.api import app
from saarathi.rituals.texts.data import ASHTOTTARAMS, NUMBERS, TEXTS
from saarathi.rituals.texts.rules import build_text as _build_text


def build_text(*a, **k):
    return _build_text(*a, **k).model_dump()


client = TestClient(app)


def test_texts_list_has_every_registered_text():
    body = client.get("/v1/texts", params={"lang": "te"}).json()
    assert [t["id"] for t in body["texts"]] == list(TEXTS)
    short = {t["id"] for t in body["texts"] if t["has_short"]}
    assert short == {"mangalam", "mantrapushpam", "panchayudha", "gayatri_dhyeya"}


@pytest.mark.parametrize("text_id", list(TEXTS))
@pytest.mark.parametrize("lang", ["te", "en"])
def test_every_text_builds_in_both_scripts(text_id, lang):
    t = build_text(text_id, lang=lang, length="long")
    assert t["verses"] and all(t["verses"])
    joined = " ".join(" ".join(v) for v in t["verses"])
    assert "@" not in joined
    if lang == "en":
        assert not any("ఀ" <= ch <= "౿" for ch in joined)


def test_mangalam_short_is_the_twelve_approved_verses():
    short = build_text("mangalam", length="short")["verses"]
    assert len(short) == 12
    assert short[0][0].startswith("లక్ష్మీచరణ")
    assert short[-1][0].startswith("మంగళాశాసనపరై")


def test_mantrapushpam_short_starts_at_rajadhirajaya_and_includes_gayatris():
    short = build_text("mantrapushpam", length="short")["verses"]
    long_ = build_text("mantrapushpam", length="long")["verses"]
    assert "".join(c for c in short[0][0] if c not in "\u0951\u0952\u1cda").startswith("రాజాధిరాజాయ")
    assert long_[-len(short) :] == short
    assert any("నారాయణాయ విద్మహే" in line for v in short for line in v)


def test_text_endpoint_errors():
    assert client.get("/v1/texts/nope").status_code == 404
    assert client.get("/v1/texts/mangalam", params={"length": "medium"}).status_code == 400
    assert client.get("/v1/texts/mangalam", params={"lang": "hi"}).status_code == 400
    r = client.get("/v1/texts/mangalam", params={"lang": "en", "length": "short"}).json()
    assert r["length"] == "short" and len(r["verses"]) == 12


def test_upacharas_are_the_sixteen_with_chamaram_last():
    for lang in ("te", "en"):
        body = client.get("/v1/upacharas", params={"lang": lang}).json()
        ups = body["upacharas"]
        assert [u["n"] for u in ups] == list(range(1, 17))
        last = ups[-1]["items"]
        chamaram = next(
            i
            for i in last
            if i["type"] == "offering" and i["lines"][0].startswith("చామరం" if lang == "te" else "cāmara")
        )
        # Chamaram, then (Stutimala pp.40-42) sattumurai, theertham, vazhi.
        tail = last[last.index(chamaram) + 1 :]
        assert [(i["type"], i["text_id"], i["long_only"]) for i in tail] == [
            ("text", "ramayana_chamaram", False),
            ("text", "sattumurai", True),
            ("theertham", None, True),
            ("text", "sattumurai_vazhi", True),
        ]
        assert tail[2]["patra"] == {"source": "all", "target": "pratigraha", "times": 1}
        assert {a["id"] for a in body["ashtottarams"]} == set(ASHTOTTARAMS)
        for u in ups:
            for item in u["items"]:
                if item["type"] == "text":
                    assert item["text_id"] in TEXTS
    snanam = client.get("/v1/upacharas").json()["upacharas"][6]
    recited = {i["text_id"]: i["long_only"] for i in snanam["items"] if i["type"] == "text"}
    assert recited == {
        "lali": True,
        "rama_keertana": False,
        "purusha_suktam": False,
        "sri_suktam": False,
        "narayanopanishat": True,
    }


def test_no_pradakshina_anywhere():
    body = client.get("/v1/upacharas").json()
    assert "ప్రదక్షిణ" not in str(body)


def test_shuddhi_and_pooja_practice():
    s = client.get("/v1/shuddhi", params={"lang": "en"}).json()["steps"]
    assert s[0]["lines"][0].startswith("apavitraḥ") and len(s[1]["lines"]) == 3
    pooja = next(p for p in client.get("/v1/practices").json()["practices"] if p["id"] == "pooja")
    assert pooja["steps"] == ["patra", "shuddhi", "waking", "achamanam", "pranayamam", "sankalpam", "upacharas"]


SVARA_TEXTS = {"purusha_suktam", "sri_suktam", "narayanopanishat", "mantrapushpam"}
SVARA_MARKS = "॒॑᳚"


LATIN_SVARA_MARKS = "\u0331\u030d\u030e"


@pytest.mark.parametrize("lang,marks", [("te", SVARA_MARKS), ("en", LATIN_SVARA_MARKS)])
def test_vedic_texts_carry_svara_marks_in_both_scripts(lang, marks):
    for text_id in SVARA_TEXTS:
        t = build_text(text_id, lang=lang)
        assert t["has_svara"]
        joined = "".join(ln for v in t["verses"] for ln in v)
        for mark in marks:
            assert mark in joined, (text_id, lang, hex(ord(mark)))
        if lang == "en":
            assert not any(m in joined for m in SVARA_MARKS)


def test_only_the_books_accented_texts_have_svaras():
    from saarathi.rituals.texts.rules import list_texts

    assert {t.id for t in list_texts().texts if t.has_svara} == SVARA_TEXTS


def test_svara_never_follows_a_halant():
    for text_id in SVARA_TEXTS:
        for verse in build_text(text_id)["verses"]:
            for line in verse:
                for i, ch in enumerate(line[1:], 1):
                    if ch in SVARA_MARKS:
                        assert line[i - 1] != "్", (text_id, line)


def test_book_prints_the_vaishnava_gayatris_without_svaras():
    for verse in build_text("mantrapushpam")["verses"]:
        for line in verse:
            if "విద్మహే" in line:
                assert not any(m in line for m in SVARA_MARKS), line


def test_waking_step():
    for lang in ("te", "en"):
        w = client.get("/v1/waking", params={"lang": lang}).json()
        assert w["claps"] == 3 and w["pages"] == "30-31"
        assert w["verses_text"] in TEXTS and w["door_text"] in TEXTS
    assert client.get("/v1/waking", params={"lang": "en"}).json()["clap"].startswith("Clap")
    v = client.get("/v1/texts/suprabhatam").json()
    assert v["verses"][0][0].startswith("కౌసల్యా సుప్రజా రామ") and len(v["verses"]) == 3
    assert v["source"] == "శ్రీపతి స్తుతిమాల p.30-31"


def test_naivedyam_long_adds_book_verses_with_mudras():
    card = next(u for u in client.get("/v1/upacharas").json()["upacharas"] if u["id"] == "naivedyam")
    ids = [(i["type"], i.get("text_id")) for i in card["items"]]
    assert ids[:3] == [("offering", None), ("text", "naivedya_slokas"), ("offering", None)]
    t = client.get("/v1/texts/naivedya_slokas", params={"lang": "en"}).json()
    assert [n["diagram"] for n in t["notes"][0]] == ["surabhi_mudra"]
    assert [n["diagram"] for n in t["notes"][-1]] == ["mriga_mudra"]
    assert t["verses"][-1] == ["ōṁ ōṁ ōṁ"]


def test_sattumurai_cues_and_repeats():
    t = client.get("/v1/texts/sattumurai").json()
    assert t["repeats"] == [2, 2, 1]
    assert [[n["diagram"] for n in v] for v in t["notes"]] == [["chamaram"], [], ["harati"]]
    assert t["verses"][2][0].startswith("పల్లాణ్డు")
    vz = client.get("/v1/texts/sattumurai_vazhi").json()
    assert vz["notes"][0][0]["diagram"] == "theertham" and vz["verses"][-1][-1].endswith("నిత్యమంగళమ్ ॥")


def test_vishnu_sahasranamam_full():
    t = client.get("/v1/texts/vishnu_sahasranamam").json()
    assert t["verses"][0][0].startswith("శుక్లాంబరధరం") and t["verses"][-1][-1] == "సర్వం శ్రీ కృష్ణార్పణమస్తు"
    # The book: read slokas 107 and 108 twice.
    twice = [v[0] for v, r in zip(t["verses"], t["repeats"], strict=True) if r == 2]
    assert [x[:6] for x in twice] == ["శంఖభృత", "వనమాలీ"]
    assert not any(c.isdigit() for v in t["verses"] for ln in v for c in ln)


@pytest.mark.parametrize("lang", ["te", "en"])
def test_search_index_covers_every_text_in_both_title_scripts(lang):
    entries = client.get("/v1/search-index", params={"lang": lang}).json()["entries"]
    assert [e["id"] for e in entries] == list(TEXTS)
    for e in entries:
        assert e["titles"] == TEXTS[e["id"]]["title"]
        # Same verse numbering as the Long text, which the app uses to open at the matched verse.
        assert len(e["verses"]) == len(_build_text(e["id"], lang=lang).verses)
    everything = "".join(ln for e in entries for v in e["verses"] for ln in v)
    assert not set(everything) & set("\u0951\u0952\u1cda")


def test_search_index_rejects_an_unknown_lang():
    assert client.get("/v1/search-index", params={"lang": "hi"}).status_code == 400


def test_sankirtanas_come_from_the_bhajana_book():
    listed = client.get("/v1/texts", params={"lang": "en"}).json()["texts"]
    got = {t["id"]: t["source"] for t in listed if t["kind"] == "sankirtana"}
    assert got == {
        "sk_narayana_krishna": "Bhajana kīrtanalu p.101-102",
        "sk_narayana_hari": "Bhajana kīrtanalu p.26-27",
        "sk_ramanuja": "Bhajana kīrtanalu p.154",
        "sk_jaya_gopala": "Bhajana kīrtanalu p.154",
        "sk_shyamasundara": "Bhajana kīrtanalu p.35-36",
    }
    # Pallavi + the book's charanam count, each verse ending in the return-to-pallavi cue.
    charanams = {
        "sk_narayana_krishna": 6,
        "sk_narayana_hari": 8,
        "sk_ramanuja": 5,
        "sk_jaya_gopala": 8,
        "sk_shyamasundara": 6,
    }
    for text_id, n in charanams.items():
        verses = build_text(text_id)["verses"]
        assert len(verses) == n + 1
        assert all(v[-1].startswith("॥") and v[-1].endswith("॥") for v in verses[1:])


def test_every_text_has_its_own_number():
    assert set(NUMBERS) == set(TEXTS)
    assert len(set(NUMBERS.values())) == len(NUMBERS)
    for lang in ("te", "en"):
        listed = client.get("/v1/texts", params={"lang": lang}).json()["texts"]
        assert {t["id"]: t["number"] for t in listed} == NUMBERS
