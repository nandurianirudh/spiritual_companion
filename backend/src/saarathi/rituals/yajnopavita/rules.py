"""Yajnopavita dharana for the guided UI, in `lang`."""

from __future__ import annotations

from saarathi.core.lang import validate_lang
from saarathi.core.translit import te_to_iast
from saarathi.rituals.yajnopavita.data import (
    MANTRA,
    TEXT,
    THREAD_COUNTS,
    THREAD_LINES,
    VINIYOGA,
    WHEN_TO_CHANGE,
)
from saarathi.rituals.yajnopavita.models import Yajnopavita


def build_yajnopavita(*, lang: str = "te") -> Yajnopavita:
    validate_lang(lang)
    s = (lambda x: x) if lang == "te" else te_to_iast
    return Yajnopavita.model_validate(
        {
            "viniyoga": [{"mantra": s(m), "body_part": b} for m, b in VINIYOGA],
            "viniyoga_instruction": TEXT["viniyoga"][lang],
            "thread_lines": {str(n): s(line) for n, line in THREAD_LINES.items()},
            "hold": TEXT["hold"][lang],
            "mantra": [s(x) for x in MANTRA],
            "mantra_instruction": TEXT["mantra"][lang],
            "wear": TEXT["wear"][lang],
            "remove_old": TEXT["remove_old"][lang],
            "remove_note": TEXT["remove_note"][lang],
            "when_to_change": WHEN_TO_CHANGE[lang],
            "thread_counts": [{"count": n, "label": label} for n, label in THREAD_COUNTS[lang].items()],
        }
    )
