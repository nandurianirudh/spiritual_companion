"""Closing clause of the Sankalpam, chosen by the practice (purpose).

Wording approved by the user 2026-12-08 ("Location-aware Sankalpam:
research" doc, section D, short customary form):
- Sandhyavandanam: nitya karma, no name and no wish list. Kainkarya line
  as printed in book_Books_sandhyavandhanam.pdf p.8 ("భగవద్భాగవతాచార్య").
- Yajnopavita dharana: name + gotra, purpose = fitness for daily rites.
- Shodashopachara pooja: name + gotra, short wish list, Sriman Narayana.
Not priest-verified yet.
"""

from __future__ import annotations

from typing import Literal, get_args

Purpose = Literal["sandhya_pratah", "sandhya_madhyahnika", "sandhya_sayam", "yajnopavita", "pooja"]
PURPOSES: tuple[str, ...] = get_args(Purpose)

# Shown when the profile has no name/gotra yet, so the slot stays visible.
BLANK = "____"

_SANDHYA_TIME = {
    "sandhya_pratah": {"te": "ప్రాతః", "en": "prātaḥ"},
    "sandhya_madhyahnika": {"te": "మాధ్యాహ్నిక", "en": "mādhyāhnika"},
    "sandhya_sayam": {"te": "సాయం", "en": "sāyaṁ"},
}

_WHO = {
    "te": "శ్రీమాన్ {gotra} గోత్రోద్భవస్య {name} నామధేయస్య, ",
    "en": "śrīmān {gotra} gōtrōdbhavasya {name} nāmadhēyasya, ",
}

_CLOSINGS = {
    "sandhya": {
        "te": "భగవద్భాగవతాచార్య కైంకర్యరూపేణ {time} సంధ్యావందనం కరిష్యే.",
        "en": "bhagavadbhāgavatācārya kaiṅkaryarūpēṇa {time} sandhyāvandanaṁ kariṣyē.",
    },
    "yajnopavita": {
        "te": "శ్రౌతస్మార్త విహిత నిత్యకర్మానుష్ఠాన యోగ్యతా సిద్ధ్యర్థం యజ్ఞోపవీత ధారణం కరిష్యే.",
        "en": "śrautasmārta vihita nityakarmānuṣṭhāna yōgyatā siddhyarthaṁ yajñōpavīta dhāraṇaṁ kariṣyē.",
    },
    "pooja": {
        "te": (
            "మమ సహకుటుంబస్య క్షేమ స్థైర్య ధైర్య వీర్య విజయ అభయ ఆయురారోగ్య "
            "ఐశ్వర్యాభివృద్ధ్యర్థం, మనోవాంఛాఫల సిద్ధ్యర్థం, శ్రీమన్నారాయణ ప్రీత్యర్థం, "
            "యావచ్ఛక్తి ధ్యానావాహనాది షోడశోపచార పూజాం కరిష్యే."
        ),
        "en": (
            "mama sahakuṭumbasya kṣēma sthairya dhairya vīrya vijaya abhaya āyurārōgya "
            "aiśvaryābhivṛddhyarthaṁ, manōvāñchāphala siddhyarthaṁ, śrīmannārāyaṇa prītyarthaṁ, "
            "yāvacchakti dhyānāvāhanādi ṣōḍaśōpacāra pūjāṁ kariṣyē."
        ),
    },
}


def validate_purpose(purpose: str) -> str:
    if purpose not in PURPOSES:
        raise ValueError(f"Unsupported purpose {purpose!r}; must be one of {list(PURPOSES)}")
    return purpose


def uses_name(purpose: str) -> bool:
    return not purpose.startswith("sandhya")


def closing(purpose: str, lang: str, *, name: str, gotra: str) -> str:
    """Everything after "శుభ తిథౌ, ". `name`/`gotra` are already in `lang`'s script."""
    validate_purpose(purpose)
    if purpose in _SANDHYA_TIME:
        return _CLOSINGS["sandhya"][lang].format(time=_SANDHYA_TIME[purpose][lang])
    who = _WHO[lang].format(gotra=gotra or BLANK, name=name or BLANK)
    return who + _CLOSINGS[purpose][lang]
