"""Waking-the-Lord step for the guided UI, in `lang`."""

from __future__ import annotations

from saarathi.core.lang import validate_lang
from saarathi.rituals.waking.data import AFTER, CLAP, CLAPS, DOOR, DOOR_TEXT, INTRO, PAGES, VERSES_TEXT
from saarathi.rituals.waking.models import Waking


def build_waking(*, lang: str = "te") -> Waking:
    validate_lang(lang)
    return Waking(
        intro=INTRO[lang],
        verses_text=VERSES_TEXT,
        claps=CLAPS,
        clap=CLAP[lang],
        door=DOOR[lang],
        door_text=DOOR_TEXT,
        after=AFTER[lang],
        pages=PAGES,
    )
