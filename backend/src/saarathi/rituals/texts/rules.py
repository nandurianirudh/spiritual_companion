"""Parse corpus texts into verses and pick the Short or Long version."""

from __future__ import annotations

import importlib
import re
from functools import cache
from typing import NamedTuple

from saarathi.core.lang import validate_lang
from saarathi.core.translit import te_to_iast
from saarathi.core.types import validate_length
from saarathi.rituals.texts.data import CUES, NUMBERS, SOURCES, TEXTS
from saarathi.rituals.texts.models import SearchEntry, SearchIndex, SearchTitles, Text, TextInfo, Texts


class UnknownTextError(LookupError):
    """No text with this id."""


class _Verse(NamedTuple):
    lines: tuple[str, ...]
    cues: tuple[str, ...] = ()
    repeat: int = 1


@cache
def _parsed(text_id: str) -> tuple[tuple[_Verse, ...], tuple[_Verse, ...]]:
    """(long verses, short verses). Markers (see corpus/README.md) are read off
    the top of each block: @short, @s, @cue <id> (stage direction before the
    verse) and @x<n> (recite the verse n times)."""
    raw: str = importlib.import_module(f"saarathi.rituals.texts.corpus.{text_id}").TEXT
    long_v: list[_Verse] = []
    short_v: list[_Verse] = []
    marked = "\n@s\n" in f"\n{raw}\n"
    in_short_tail = False
    for block in raw.strip().split("\n\n"):
        lines = [ln.strip() for ln in block.strip().split("\n") if ln.strip()]
        is_short = in_short_tail
        cues: list[str] = []
        repeat = 1
        while lines and lines[0].startswith("@"):
            m = lines.pop(0)
            if m == "@short":
                in_short_tail = is_short = True
            elif m == "@s":
                is_short = True
            elif m.startswith("@cue "):
                cue = m[5:].strip()
                if cue not in CUES:
                    raise ValueError(f"{text_id}: unknown cue {cue!r}")
                cues.append(cue)
            elif re.fullmatch(r"@x[2-9]", m):
                repeat = int(m[2])
            else:
                raise ValueError(f"{text_id}: unknown marker {m!r}")
        if not lines:
            continue
        verse = _Verse(tuple(lines), tuple(cues), repeat)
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
    return any(ch in SVARA_MARKS for verse in long_v for line in verse.lines for ch in line)


def _meta(text_id: str, lang: str) -> dict[str, object]:
    t = TEXTS[text_id]
    return {
        "id": text_id,
        "number": NUMBERS[text_id],
        "title": t["title"][lang],
        "kind": t["kind"],
        "source": f"{SOURCES[t.get('book', 'nityanusthanam')][lang]} p.{t['pages']}",
        "has_short": has_short(text_id),
        "has_svara": has_svara(text_id),
        "note": t["note"][lang] if "note" in t else None,
    }


def list_texts(*, lang: str = "te") -> Texts:
    validate_lang(lang)
    return Texts(texts=[TextInfo.model_validate(_meta(tid, lang)) for tid in TEXTS])


_NO_SVARA = str.maketrans("", "", SVARA_MARKS)


@cache
def build_search_index(*, lang: str = "te") -> SearchIndex:
    """Every text's titles and lines in one answer, for the Library's as-you-type search."""
    validate_lang(lang)
    script = (lambda s: s) if lang == "te" else te_to_iast
    return SearchIndex(
        entries=[
            SearchEntry(
                id=tid,
                titles=SearchTitles.model_validate(t["title"]),
                verses=[[script(ln.translate(_NO_SVARA)) for ln in v.lines] for v in _parsed(tid)[0]],
            )
            for tid, t in TEXTS.items()
        ]
    )


def build_text(text_id: str, *, lang: str = "te", length: str = "long") -> Text:
    """One text's verses. Raises UnknownTextError for an unknown id, ValueError for bad lang/length."""
    validate_lang(lang)
    validate_length(length)
    if text_id not in TEXTS:
        raise UnknownTextError(text_id)
    long_v, short_v = _parsed(text_id)
    verses = short_v if length == "short" else long_v
    script = (lambda s: s) if lang == "te" else (lambda s: te_to_iast(s).translate(_LATIN_SVARA))
    return Text.model_validate(
        {
            **_meta(text_id, lang),
            "length": length,
            "verses": [[script(ln) for ln in v.lines] for v in verses],
            "notes": [[{"text": CUES[c][lang], "diagram": CUES[c].get("diagram")} for c in v.cues] for v in verses],
            "repeats": [v.repeat for v in verses],
        }
    )
