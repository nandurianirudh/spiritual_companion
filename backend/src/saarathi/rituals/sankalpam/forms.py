"""Turns provider Panchangam values into the forms the Sankalpam recites.

The provider's names carry their own suffixes ("శరద్ ఋతువు", "శనివారం",
"కృష్ణ పక్షం", "Sharada (Autumn)"), and the template adds the Sanskrit case
ending after each slot ("ఋతౌ", "వాసరే", "పక్షే"), so filling them in raw
doubled the endings ("శరద్ ఋతువు ఋతౌ"). This module strips those suffixes,
and maps the weekday to the customary Sankalpam name listed in
book_Books_sandhyavandhanam.pdf printed p.94 (భానువాసరః … మందవాసరః), e.g.
Tuesday is "భౌమ వాసరే", not "మంగళవారం వాసరే".

Unknown values fall through with only the generic suffix stripping, so a
provider change degrades to slightly-off wording rather than an error.
"""

from __future__ import annotations

import re

from saarathi.core.translit import te_to_iast
from saarathi.panchangam.schema import Panchangam

# Customary weekday stems (book p.94), keyed by every provider spelling seen
# or expected, casefolded. Index 0 = Sunday.
_VARA_STEMS = {
    "te": ("భాను", "ఇందు", "భౌమ", "సౌమ్య", "గురు", "భృగు", "మంద"),
    "en": ("bhānu", "indu", "bhauma", "saumya", "guru", "bhṛgu", "manda"),
}
_VARA_INDEX = {
    name.casefold(): i
    for i, names in enumerate(
        (
            ("ఆదివారం", "ఆదివారము", "Sunday", "Ravivara", "Ravivaram"),
            ("సోమవారం", "సోమవారము", "Monday", "Somavara", "Somavaram"),
            ("మంగళవారం", "మంగళవారము", "Tuesday", "Mangalavara", "Mangalavaram"),
            ("బుధవారం", "బుధవారము", "Wednesday", "Budhavara", "Budhavaram"),
            ("గురువారం", "గురువారము", "Thursday", "Guruvara", "Guruvaram"),
            ("శుక్రవారం", "శుక్రవారము", "Friday", "Shukravara", "Shukravaram"),
            ("శనివారం", "శనివారము", "Saturday", "Shanivara", "Shanivaram"),
        )
    )
    for name in names
}

# Ayana is recited as one compound with its ending ("దక్షిణాయనే"), so the
# template has no separate "అయనే" after this slot.
_AYANA = {
    "uttara": {"te": "ఉత్తరాయణే", "en": "uttarāyaṇē"},
    "dakshina": {"te": "దక్షిణాయనే", "en": "dakṣiṇāyanē"},
}


def _strip(value: str, *suffixes: str) -> str:
    v = re.sub(r"\s*\(.*?\)\s*", " ", value).strip()  # "Sharada (Autumn)" -> "Sharada"
    for s in suffixes:
        v = re.sub(rf"\s*{re.escape(s)}$", "", v, flags=re.IGNORECASE).strip()
    return v


def vara_form(value: str, lang: str) -> str:
    i = _VARA_INDEX.get(value.strip().casefold())
    if i is None:
        return _strip(value, "వారం", "వారము", "vara", "varam")
    return _VARA_STEMS[lang][i]


def ayana_form(value: str, lang: str) -> str:
    v = value.casefold()
    if "ఉత్తర" in v or "uttara" in v:
        return _AYANA["uttara"][lang]
    if "దక్షిణ" in v or "dakshina" in v or "dakṣiṇa" in v:
        return _AYANA["dakshina"][lang]
    return f"{value} {'అయనే' if lang == 'te' else 'ayanē'}"


def masa_form(value: str) -> str:
    v = _strip(value, "మాసం", "మాసము", "masam", "masa")
    # Telugu nominative "శ్రావణం" -> stem "శ్రావణ" before "మాసే".
    return v.removesuffix("ం")


def slot_forms(p: Panchangam, lang: str) -> dict[str, str]:
    """The exact strings filled into each Sankalpam slot, in template order."""
    return {
        "samvatsara": _strip(p.samvatsara, "సంవత్సరం", "సంవత్సరము", "samvatsaram", "samvatsara"),
        "ayana": ayana_form(p.ayana, lang),
        "ritu": _strip(p.ritu, "ఋతువు", "ఋతుః", "ritu", "rutu"),
        "masa": masa_form(p.masa),
        "paksha": _strip(p.paksha, "పక్షం", "పక్షము", "paksha", "paksham"),
        "tithi": _strip(p.tithi, "తిథి", "tithi"),
        "vara": vara_form(p.vara, lang),
        "nakshatra": _strip(p.nakshatra, "నక్షత్రం", "నక్షత్రము", "nakshatram", "nakshatra"),
    }


# The provider's English side gives plain names ("Sharada", "Krishna", "Purva Bhadrapada").
# The `en` script is IAST of the Telugu recitation everywhere else, so the en Sankalpam takes
# these slots from the Telugu Panchangam, romanized (audit item 12, approved 2026-12-19).
_FROM_TELUGU = ("samvatsara", "ritu", "masa", "paksha", "tithi", "nakshatra")
_NASAL = {"kg": "ṅ", "cj": "ñ", "ṭḍ": "ṇ", "td": "n", "pb": "m"}


def _iast(te: str) -> str:
    """IAST for a slot word, with ṛ for r̥ and the class nasal for ṁ before a stop (manda, not maṁda)."""
    out = te_to_iast(te).replace("r̥", "ṛ").replace("l̥", "ḷ")
    for stops, nasal in _NASAL.items():
        out = re.sub(rf"ṁ(?=[{stops}])", nasal, out)
    return out


def iast_slot_forms(te_panchangam: Panchangam) -> dict[str, str]:
    """English slots romanized from the Telugu Panchangam; ayana and vara use the en tables."""
    te = slot_forms(te_panchangam, "te")
    en = slot_forms(te_panchangam, "en")
    return {k: (_iast(te[k]) if k in _FROM_TELUGU else en[k]) for k in te}
