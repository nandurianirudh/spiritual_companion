"""Pranayamam as structured steps, for the guided UI. Same source and
wording as template.py (book_Books_sandhyavandhanam.pdf pp.6-7).

Three sections: viniyoga lines (each with the body part touched), the
nose-holding mudra, then the three breath phases with the lines recited
in each and which nostril is open.
"""

from __future__ import annotations

from typing import TypedDict

from saarathi.rituals.pranayamam.models import PranayamamSteps

# (te, en, body_part or None)
_VINIYOGA = (
    ("పృథివ్యాః మేరుః పృష్ఠ ఋషిః", "pṛthivyāḥ mēruḥ pṛṣṭha ṛṣiḥ", "head"),
    ("సుతలం ఛందః", "sutalaṁ chandaḥ", "nose"),
    ("కూర్మోదేవతా, ఆసనే వినియోగః", "kūrmō dēvatā, āsanē viniyōgaḥ", "heart"),
    ("ఓం అనంతాసనాయ నమః", "ōṁ anantāsanāya namaḥ", "seat"),
    ("ప్రాణస్య పరబ్రహ్మ ఋషిః", "prāṇasya parabrahma ṛṣiḥ", "head"),
    ("దైవీ గాయత్రీ ఛందః", "daivī gāyatrī chandaḥ", "nose"),
    ("పరమాత్మా దేవతా", "paramātmā dēvatā", "heart"),
    ("ప్రాణాయామే వినియోగః", "prāṇāyāmē viniyōgaḥ", None),
)

_MUDRA = {
    "te": "కుడి బ్రొటన వ్రేలితోను ఉంగరపు వ్రేలితోను ముక్కును పట్టుకొని, మధ్య వ్రేలును లోనికి మడిచి ఉంచవలెను.",
    "en": "Hold the nose with the right thumb and ring finger, folding the middle finger inward.",
}


class _Phase(TypedDict):
    phase: str
    open_nostril: str | None
    instruction: dict[str, str]
    lines: dict[str, list[str]]


_PHASES: tuple[_Phase, ...] = (
    {
        "phase": "puraka",
        "open_nostril": "left",
        "instruction": {
            "te": "కుడి ముక్కుతో గాలిని వదలి, ఎడమ ముక్కుతో గాలిని పీలుస్తూ",
            "en": "Breathe out through the right nostril, then breathe in through the left while reciting:",
        },
        "lines": {
            "te": ["ఓం భూః ఓం భువః ఓగం సువః", "ఓం మహః ఓం జనః ఓం తపః ఓగం సత్యం"],
            "en": ["ōṁ bhūḥ ōṁ bhuvaḥ ōgaṁ suvaḥ", "ōṁ mahaḥ ōṁ janaḥ ōṁ tapaḥ ōgaṁ satyaṁ"],
        },
    },
    {
        "phase": "kumbhaka",
        "open_nostril": None,
        "instruction": {"te": "రెండు ముక్కులను మూసి", "en": "Close both nostrils and hold:"},
        "lines": {
            "te": [
                "ఓం తత్సవితుర్వరేణ్యం భర్గో దేవస్య ధీమహి ధియో యోనః ప్రచోదయాత్ ।",
                "ఓమాపో జ్యోతీ రసోఽమృతం బ్రహ్మ భూర్భువస్సువరోమ్ ॥",
            ],
            "en": [
                "ōṁ tatsaviturvarēṇyaṁ bhargō dēvasya dhīmahi dhiyō yōnaḥ pracōdayāt |",
                "ōmāpō jyōtī rasō'mṛtaṁ brahma bhūrbhuvassuvarōm ||",
            ],
        },
    },
    {
        "phase": "rechaka",
        "open_nostril": "right",
        "instruction": {"te": "కుడి ముక్కుతో గాలిని వదలుతూ", "en": "Breathe out through the right nostril:"},
        "lines": {"te": ["భూర్భువస్సువరోమ్ ॥"], "en": ["bhūrbhuvassuvarōm ||"]},
    },
)


def pranayamam_steps(lang: str) -> PranayamamSteps:
    i = 0 if lang == "te" else 1
    return PranayamamSteps.model_validate(
        {
            "viniyoga": [{"mantra": v[i], "body_part": v[2]} for v in _VINIYOGA],
            "mudra": _MUDRA[lang],
            "phases": [
                {
                    "phase": p["phase"],
                    "open_nostril": p["open_nostril"],
                    "instruction": p["instruction"][lang],
                    "lines": p["lines"][lang],
                }
                for p in _PHASES
            ],
        }
    )
