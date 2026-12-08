"""Telugu -> IAST-style romanization for the `en` side of book texts.

Uses ISO 15919 (long ē/ō, anusvara ṁ), matching the hand-written `en`
templates elsewhere (e.g. "ōṁ kēśavāya namaḥ"). Dandas become | and ||.
"""

from __future__ import annotations

from functools import lru_cache

from indic_transliteration import sanscript


@lru_cache(maxsize=4096)
def te_to_iast(text: str) -> str:
    out = sanscript.transliterate(text, sanscript.TELUGU, sanscript.ISO)
    return out.replace("॥", "||").replace("।", "|")
