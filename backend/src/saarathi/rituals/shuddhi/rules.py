"""Shuddhi steps for the guided UI, in `lang`."""

from __future__ import annotations

from saarathi.core.lang import validate_lang
from saarathi.core.translit import te_to_iast
from saarathi.rituals.shuddhi.data import (
    MANTRA,
    MANTRA_INSTRUCTION,
    VERSE,
    VERSE_INSTRUCTION,
)
from saarathi.rituals.shuddhi.models import Shuddhi, ShuddhiStep


def build_shuddhi(*, lang: str = "te") -> Shuddhi:
    validate_lang(lang)
    script = (lambda s: s) if lang == "te" else te_to_iast
    return Shuddhi(
        steps=[
            ShuddhiStep(lines=[script(v) for v in VERSE], instruction=VERSE_INSTRUCTION[lang]),
            ShuddhiStep(lines=[script(MANTRA)] * 3, instruction=MANTRA_INSTRUCTION[lang]),
        ]
    )
