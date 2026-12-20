"""The 16 upacharas as API-ready cards, in `lang`."""

from __future__ import annotations

from saarathi.core.lang import validate_lang
from saarathi.core.translit import te_to_iast
from saarathi.rituals.patra.rules import patra_move
from saarathi.rituals.texts.data import ASHTOTTARAMS, TEXTS
from saarathi.rituals.upacharas.data import CLOSING, FORMULA, UPACHARAS
from saarathi.rituals.upacharas.models import Upacharas


def _item(raw: tuple, lang: str) -> dict[str, object]:
    script = (lambda s: s) if lang == "te" else te_to_iast
    kind = raw[0]
    if kind in ("offer", "line"):
        return {
            "type": "offering",
            "formula": kind == "offer",
            "lines": [script(x) for x in raw[1].split("\n")],
            "patra": patra_move(raw[2] if len(raw) > 2 else None),
        }
    if kind == "theertham":
        return {"type": "theertham", "patra": patra_move("all"), "long_only": True}
    if kind == "text":
        return {"type": "text", "text_id": raw[1], "title": TEXTS[raw[1]]["title"][lang], "long_only": raw[2] == "long"}
    return {
        "type": "ashtottaram",
        "text_id": None,
        "title": "అష్టోత్తరం" if lang == "te" else "Aṣṭōttaram",
        "long_only": True,
    }


def build_upacharas(*, lang: str = "te") -> Upacharas:
    validate_lang(lang)
    script = (lambda s: s) if lang == "te" else te_to_iast
    return Upacharas.model_validate(
        {
            "formula": [script(x) for x in FORMULA],
            "upacharas": [
                {
                    "id": u["id"],
                    "n": n,
                    "title": u["title"][lang],
                    "instruction": u["instruction"][lang],
                    "pages": u["pages"],
                    "items": [_item(i, lang) for i in u["items"]],
                }
                for n, u in enumerate(UPACHARAS, start=1)
            ],
            "closing": [script(x) for x in CLOSING],
            "ashtottarams": [{"id": a, "title": TEXTS[a]["title"][lang]} for a in ASHTOTTARAMS],
        }
    )
