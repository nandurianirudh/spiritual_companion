"""Parse corpus texts into verses and pick the Short or Long version."""

from __future__ import annotations

import importlib
from functools import cache

from saarathi.core.lang import validate_lang
from saarathi.core.translit import te_to_iast
from saarathi.rituals.texts.data import SOURCE, TEXTS

LENGTHS = ("short", "long")


def validate_length(length: str) -> str:
    if length not in LENGTHS:
        raise ValueError(f"Unsupported length {length!r}; must be one of {list(LENGTHS)}")
    return length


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


def _meta(text_id: str, lang: str) -> dict:
    t = TEXTS[text_id]
    return {
        "id": text_id,
        "title": t["title"][lang],
        "kind": t["kind"],
        "source": f"{SOURCE[lang]} p.{t['pages']}",
        "has_short": has_short(text_id),
    }


def list_texts(*, lang: str = "te") -> list[dict]:
    validate_lang(lang)
    return [_meta(tid, lang) for tid in TEXTS]


def build_text(text_id: str, *, lang: str = "te", length: str = "long") -> dict:
    """One text's verses. Raises KeyError for an unknown id, ValueError for bad lang/length."""
    validate_lang(lang)
    validate_length(length)
    if text_id not in TEXTS:
        raise KeyError(text_id)
    long_v, short_v = _parsed(text_id)
    verses = short_v if length == "short" else long_v
    if lang == "en":
        verses = tuple(tuple(te_to_iast(ln) for ln in v) for v in verses)
    return {**_meta(text_id, lang), "length": length, "verses": [list(v) for v in verses]}
