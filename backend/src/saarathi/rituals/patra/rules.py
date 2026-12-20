"""Vessel layout for the pooja's setup step, and the water move of an offering."""

from __future__ import annotations

from saarathi.core.lang import validate_lang
from saarathi.core.translit import te_to_iast
from saarathi.rituals.patra.data import COUNTS, LAYOUTS, VESSELS
from saarathi.rituals.patra.models import Patra, PatraMove, Vessel


def validate_count(count: int) -> int:
    if count not in COUNTS:
        raise ValueError(f"count must be one of {COUNTS}, got {count!r}")
    return count


def build_patra(*, count: int = 5, lang: str = "te") -> Patra:
    validate_lang(lang)
    validate_count(count)
    vessels = []
    for vid, num, pos in LAYOUTS[count]:
        v = VESSELS[vid]
        vessels.append(
            Vessel.model_validate(
                {
                    "id": vid,
                    "num": num,
                    "position": pos,
                    "name": v["te"] if lang == "te" else te_to_iast(v["te"]),
                    "use": v["use_te"] if lang == "te" else v["use_en"],
                    "times": v.get("times"),
                }
            )
        )
    return Patra.model_validate({"count": count, "vessels": vessels})


def patra_move(tag: str | tuple[str, str] | None) -> PatraMove | None:
    """An upachara item's tag -> {source, target}. Tag is a 5-patra vessel id,
    or (vessel id, "lord") for abhishekam. Target defaults to the pratigraha."""
    if tag is None:
        return None
    if tag == "all":  # theertham: every patra's water into the pratigraha (Stutimala p.41)
        return PatraMove.model_validate({"source": "all", "target": "pratigraha", "times": 1})
    source, target = (tag, "pratigraha") if isinstance(tag, str) else tag
    if source not in VESSELS or target not in ("pratigraha", "lord"):
        raise ValueError(f"bad patra tag {tag!r}")
    return PatraMove.model_validate({"source": source, "target": target, "times": VESSELS[source].get("times") or 1})
