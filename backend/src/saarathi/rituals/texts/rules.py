"""Parse corpus texts into verses and pick the Short or Long version."""

from __future__ import annotations

import importlib
from functools import cache

from saarathi.core.lang import validate_lang
from saarathi.core.translit import te_to_iast
from saarathi.core.types import validate_length
from saarathi.rituals.texts.data import SOURCE, TEXTS
from saarathi.rituals.texts.models import Text, TextInfo, Texts


class UnknownTextError(LookupError):
    """No text with this id."""



@cache
def _parsed(text_id: str) -> tuple[tuple[tuple[str, ...], ...], tuple[tuple[str, ...], ...]]:
    """(long verses, short verses), each verse a tuple of lines (Telugu)."""
    raw: str = importlib.import_module(f"saarathi.rituals.texts.corpus.{text_id}").TEXT
    long_v: list[tuple[str, ...]] = []
    short_v: list[tuple[str, ...]] = []
    marked = "\n@s\n" in f"\n{raw}\n"
    in_short_tail = False
    for block in raw.strip().split("\n\n"):
        lines = [ln.strip() for ln in block.strip().split("\n") if ln.strip()]
        is_short = in_short_tail
        if lines and lines[0] == "@short":
            in_short_tail = is_short = True
            lines = lines[1:]
        if lines and lines[0] == "@s":
            is_short = True
            lines = lines[1:]
        if not lines:
            continue
        verse = tuple(lines)
        long_v.append(verse)
        if is_short:
            short_v.append(verse)
    if not (marked or in_short_tail):
        short_v = list(long_v)
    return tuple(long_v), tuple(short_v)


def has_short(text_id: str) -> bool:
    long_v, short_v = _parsed(text_id)
    return len(short_v) < len(long_v)


SVARA_MARKS = "\u0951\u0952\u1cda"


# In IAST the Telugu svara marks become the Latin combining marks that look the
# same (Latin fonts lack the Devanagari-block ones): anudatta underline U+0331,
# svarita vertical line above U+030D, dirgha svarita double line above U+030E.
_LATIN_SVARA = str.maketrans({"\u0952": "\u0331", "\u0951": "\u030d", "\u1cda": "\u030e"})


def has_svara(text_id: str) -> bool:
    long_v, _ = _parsed(text_id)
    return any(ch in SVARA_MARKS for verse in long_v for line in verse for ch in line)


def _meta(text_id: str, lang: str) -> dict[str, object]:
    t = TEXTS[text_id]
    return {
        "id": text_id,
        "title": t["title"][lang],
        "kind": t["kind"],
        "source": f"{SOURCE[lang]} p.{t['pages']}",
        "has_short": has_short(text_id),
        "has_svara": has_svara(text_id),
        "note": t["note"][lang] if "note" in t else None,
    }


def list_texts(*, lang: str = "te") -> Texts:
    validate_lang(lang)
    return Texts(texts=[TextInfo.model_validate(_meta(tid, lang)) for tid in TEXTS])


def build_text(text_id: str, *, lang: str = "te", length: str = "long") -> Text:
    """One text's verses. Raises UnknownTextError for an unknown id, ValueError for bad lang/length."""
    validate_lang(lang)
    validate_length(length)
    if text_id not in TEXTS:
        raise UnknownTextError(text_id)
    long_v, short_v = _parsed(text_id)
    verses = short_v if length == "short" else long_v
    if lang == "en":
        verses = tuple(tuple(te_to_iast(ln).translate(_LATIN_SVARA) for ln in v) for v in verses)
    return Text.model_validate({**_meta(text_id, lang), "length": length, "verses": [list(v) for v in verses]})
