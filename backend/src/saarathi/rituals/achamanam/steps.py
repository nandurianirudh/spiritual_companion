"""Achamanam as structured steps, for the guided UI (book's 13-name form,
user decision 2026-12-08). Same source and wording as template.py
(book_Books_sandhyavandhanam.pdf pp.4-6); the text template stays for
plain-text clients.

body_part ids are shared with the UI's body diagram: lips, eye, nostril,
ear, shoulder, navel, heart, head. side is the practitioner's own side.
fingers ids are shared with the UI's hand icons: gokarna, index_thumb,
ring_thumb, little_thumb, all5, palm.
"""

from __future__ import annotations

from saarathi.rituals.achamanam.models import AchamanamStep

_SIPS = (
    ("ఓం అచ్యుతాయ నమః", "ōṁ acyutāya namaḥ"),
    ("ఓం అనంతాయ నమః", "ōṁ anantāya namaḥ"),
    ("ఓం గోవిందాయ నమః", "ōṁ gōvindāya namaḥ"),
)

# (te mantra, en mantra, body_part, side, fingers)
_TOUCHES = (
    ("ఓం కేశవాయ నమః", "ōṁ kēśavāya namaḥ", "lips", "right", "index_thumb"),
    ("ఓం నారాయణాయ నమః", "ōṁ nārāyaṇāya namaḥ", "lips", "left", "index_thumb"),
    ("ఓం మాధవాయ నమః", "ōṁ mādhavāya namaḥ", "eye", "right", "ring_thumb"),
    ("ఓం గోవిందాయ నమః", "ōṁ gōvindāya namaḥ", "eye", "left", "ring_thumb"),
    ("ఓం విష్ణవే నమః", "ōṁ viṣṇavē namaḥ", "nostril", "right", "index_thumb"),
    ("ఓం మధుసూదనాయ నమః", "ōṁ madhusūdanāya namaḥ", "nostril", "left", "index_thumb"),
    ("ఓం త్రివిక్రమాయ నమః", "ōṁ trivikramāya namaḥ", "ear", "right", "little_thumb"),
    ("ఓం వామనాయ నమః", "ōṁ vāmanāya namaḥ", "ear", "left", "little_thumb"),
    ("ఓం శ్రీధరాయ నమః", "ōṁ śrīdharāya namaḥ", "shoulder", "right", "all5"),
    ("ఓం హృషీకేశాయ నమః", "ōṁ hṛṣīkēśāya namaḥ", "shoulder", "left", "all5"),
    ("ఓం పద్మనాభాయ నమః", "ōṁ padmanābhāya namaḥ", "navel", None, "palm"),
    ("ఓం దామోదరాయ నమః", "ōṁ dāmōdarāya namaḥ", "heart", None, "palm"),
    ("ఓం శ్రీ వాసుదేవాయ నమః", "ōṁ śrī vāsudēvāya namaḥ", "head", None, "palm"),
)

_PART_TE = {
    "lips": "పెదవి",
    "eye": "నేత్రము",
    "nostril": "నాసిక",
    "ear": "చెవి",
    "shoulder": "భుజము",
    "navel": "నాభి",
    "heart": "హృదయము",
    "head": "శిరస్సు",
}
_PART_EN = {
    "lips": "side of the lips",
    "eye": "eye",
    "nostril": "nostril",
    "ear": "ear",
    "shoulder": "shoulder",
    "navel": "navel",
    "heart": "heart",
    "head": "top of the head",
}
_FINGERS_TE = {
    "index_thumb": "చూపుడు వ్రేలు, బ్రొటన వ్రేలు",
    "ring_thumb": "ఉంగరపు వ్రేలు, బ్రొటన వ్రేలు",
    "little_thumb": "చిటికెన వ్రేలు, బ్రొటన వ్రేలు",
    "all5": "ఐదు వ్రేళ్ళు",
    "palm": "అరచేయి",
}
_FINGERS_EN = {
    "index_thumb": "index finger and thumb",
    "ring_thumb": "ring finger and thumb",
    "little_thumb": "little finger and thumb",
    "all5": "all five fingers",
    "palm": "palm",
}
_SIDE_TE = {"right": "కుడి", "left": "ఎడమ", None: ""}


def _instruction(part: str, side: str | None, fingers: str, lang: str) -> str:
    if lang == "te":
        return f"{_FINGERS_TE[fingers]}తో {_SIDE_TE[side]} {_PART_TE[part]}".replace("  ", " ")
    where = f"{side} {_PART_EN[part]}" if side else _PART_EN[part]
    return f"Touch the {where} with the {_FINGERS_EN[fingers]}."


def achamanam_steps(lang: str) -> list[AchamanamStep]:
    i = 0 if lang == "te" else 1
    sip_note = (
        "అరచేతిని గోకర్ణాకృతిలో పెట్టి నీటిని త్రాగవలెను." if lang == "te" else "Cup the right palm like a cow's ear and sip the water."
    )
    steps = [
        AchamanamStep(kind="sip", mantra=m[i], instruction=sip_note, body_part="lips", side=None, fingers="gokarna")
        for m in _SIPS
    ]
    for te, en, part, side, fingers in _TOUCHES:
        steps.append(
            AchamanamStep.model_validate(
                {
                    "kind": "touch",
                    "mantra": (te, en)[i],
                    "instruction": _instruction(part, side, fingers, lang),
                    "body_part": part,
                    "side": side,
                    "fingers": fingers,
                }
            )
        )
    return steps
