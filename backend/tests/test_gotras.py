import pytest
from fastapi.testclient import TestClient

from saarathi.api import app
from saarathi.rituals.pravara.data import GOTRA_LABELS, GOTRA_NAMES, GOTRA_PRAVARAS
from saarathi.rituals.pravara.rules import build_pravara

client = TestClient(app)
DROPDOWN = ["Kaushika", "Bharadwaja", "Kaundinya", "Vishwamitra", "Kashyapa", "Srivatsa", "Atreya"]


def test_gotras_endpoint_lists_the_seven():
    body = client.get("/v1/gotras").json()
    assert [g["en"] for g in body["gotras"]] == DROPDOWN


def test_every_gotra_has_complete_bilingual_data():
    for key in GOTRA_NAMES:
        assert len(GOTRA_PRAVARAS[key]["te"]) == len(GOTRA_PRAVARAS[key]["en"])
        assert GOTRA_LABELS[key]["te"] and GOTRA_LABELS[key]["en"]


@pytest.mark.parametrize("gotra", DROPDOWN)
def test_pravara_builds_for_each(gotra):
    for lang in ("te", "en"):
        assert "ప్రవరాన్విత" in build_pravara(gotra, lang="te")
        assert build_pravara(gotra, lang=lang)


def test_srivatsa_is_pancharsheya_and_spellings_resolve():
    assert "పంచార్షేయ" in build_pravara("Srivatsa")
    assert "భార్గవ చ్యావన ఆప్నవాన ఔర్వ జామదగ్న్య" in build_pravara("శ్రీవత్స")
    for spelling in ("Kausika", "Koundinya", "Viswamitra", "Athreya", "kashyap"):
        assert client.get("/v1/pravara", params={"gotra": spelling}).status_code == 200
