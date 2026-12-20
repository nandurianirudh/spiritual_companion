"""Gayatri japa for the guided UI, in `lang`."""

from __future__ import annotations

from saarathi.core.lang import validate_lang
from saarathi.core.translit import te_to_iast
from saarathi.rituals.gayatri.data import AVAHANA, MANTRA, SAMPURNAM, TEXT
from saarathi.rituals.gayatri.models import Gayatri

DEFAULT_COUNT = 11


def build_gayatri(*, lang: str = "te") -> Gayatri:
    validate_lang(lang)
    s = (lambda x: x) if lang == "te" else te_to_iast
    return Gayatri.model_validate(
        {
            "mantra": [s(x) for x in MANTRA],
            "count": DEFAULT_COUNT,
            "japa_instruction": TEXT["japa"][lang],
            "avahana": [{"mantra": s(m), "body_part": b} for m, b in AVAHANA],
            "avahana_instruction": TEXT["avahana"][lang],
            "sampurnam": s(SAMPURNAM),
            "sampurnam_instruction": TEXT["sampurnam"][lang],
        }
    )
