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


def build_shuddhi(*, lang: str = "te") -> list[dict]:
    validate_lang(lang)
    script = (lambda s: s) if lang == "te" else te_to_iast
    return [
        {"lines": [script(v) for v in VERSE], "instruction": VERSE_INSTRUCTION[lang]},
        {"lines": [script(MANTRA)] * 3, "instruction": MANTRA_INSTRUCTION[lang]},
    ]
