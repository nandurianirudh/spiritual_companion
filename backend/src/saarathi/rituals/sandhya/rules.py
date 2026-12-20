"""Sandhyavandanam main part as an ordered list of steps for the guided UI.

`ref` steps reuse an existing card (achamanam, pranayamam, gayatri, pravara);
`lines` are shown before it and `after` lines after it. `hymn` (upasthanam
only) is a long recitation as verses, which the UI shows in its recitation
box / read-along reader after `lines`. Steps with
`conditional="late"` (the chaturtha arghya) show only once the main time has
passed; the UI decides that from `late_after` and the day's sunrise/sunset.
"""

from __future__ import annotations

from saarathi.core.lang import validate_lang
from saarathi.core.translit import te_to_iast
from saarathi.core.types import validate_length
from saarathi.rituals.gayatri.data import AVAHANA as GAYATRI_TOUCHES
from saarathi.rituals.sandhya import data as d
from saarathi.rituals.sandhya.models import Sandhya

# User decision Q1/Q2 (documents/BACKLOG.md): the only Short/Long difference.
JAPA_PRANAYAMAM = {"short": 3, "long": 11}
ASHTAKSHARI_COUNT = {"short": 3, "long": 11}
GAYATRI_COUNT = 11


def validate_time(time: str) -> str:
    if time not in d.TIMES:
        raise ValueError(f"time must be one of {', '.join(d.TIMES)}; got {time!r}")
    return time


def _line(raw: dict, lang: str) -> dict:
    if raw["kind"] == "mantra":
        text = raw["te"] if lang == "te" else te_to_iast(raw["te"])
    else:
        text = raw[lang]
    out = {
        "kind": raw["kind"],
        "text": text,
        "body_part": raw.get("body_part"),
        "direction": raw.get("direction"),
        "direction_label": d.DIRECTION_HOW[raw["direction"]][lang] if raw.get("direction") else None,
        "diagram": raw.get("diagram"),
        "review": bool(raw.get("review")),
    }
    return out


def _step(sid: str, segment: str, lang: str, *, lines=(), after=(), hymn=(), **kw) -> dict:
    te, en = d.TITLES[sid.split("_", 1)[0] if sid.startswith(("achamanam_", "pranayamam_", "pravara_")) else sid]
    return {
        "id": sid,
        "title": te if lang == "te" else en,
        "segment": segment,
        "ref": kw.get("ref"),
        "posture": kw.get("posture"),
        "facing": kw.get("facing"),
        "count": kw.get("count", 1),
        "conditional": kw.get("conditional"),
        "diagram": kw.get("diagram"),
        "breath_only": kw.get("breath_only", False),
        "lines": [_line(x, lang) for x in lines],
        "after": [_line(x, lang) for x in after],
        "hymn": [[_line(x, lang) for x in verse] for verse in hymn],
        "mantra": [_line(d.M(x), lang) for x in kw.get("mantra", ())],
        "ashtakshari": kw.get("ashtakshari"),
    }


def build_sandhya(time: str = "pratah", *, lang: str = "te", length: str = "long") -> Sandhya:
    validate_lang(lang)
    validate_time(time)
    validate_length(length)
    t = time
    s = (lambda x: x) if lang == "te" else te_to_iast
    face = d.FACING[t]
    tw = d.TIME_WORD[t]
    arghya_sankalpa = d.M(d.SANKALPA_HEAD + d.ARGHYA_SANKALPA[t])
    upasthanam_sankalpa = d.M(d.SANKALPA_HEAD + f"{tw} సంధ్యావందనోపస్థానం కరిష్యే ॥")
    touches = [d.M(m, body_part=b) for m, b in GAYATRI_TOUCHES]
    japa_posture = d.JAPA_POSTURE[t]

    P, G, U = "preparation", "gayatri", "upasthanam"
    steps = [
        _step("marjanam", P, lang, lines=d.MARJANAM, posture="sit", diagram="sprinkle"),
        _step("prashana", P, lang, lines=d.PRASHANA[t], posture="sit", diagram="palm"),
        _step("achamanam_2", P, lang, ref="achamanam", posture="sit"),
        _step("punar_marjanam", P, lang, lines=d.PUNAR_MARJANAM, posture="sit", diagram="sprinkle"),
        _step("achamanam_3", P, lang, ref="achamanam", posture="sit"),
        _step("pranayamam_2", P, lang, ref="pranayamam", posture="sit"),
        _step(
            "arghya",
            P,
            lang,
            lines=[arghya_sankalpa, d.FACE_LINE[face], d.ARGHYA_HOW],
            mantra=d.GAYATRI,
            count=3,
            posture="stand",
            facing=face,
            diagram="arghya",
        ),
        _step("pranayamam_late", P, lang, ref="pranayamam", posture="sit", conditional="late"),
        _step(
            "chaturtha_arghya",
            P,
            lang,
            lines=d.CHATURTHA,
            posture="stand",
            facing=face,
            conditional="late",
            diagram="arghya",
        ),
        _step("pradakshina", P, lang, lines=d.PRADAKSHINA, posture="stand"),
        _step("tarpanam", P, lang, lines=d.TARPANAM, posture="stand"),
        _step("japa_viniyoga", G, lang, lines=d.JAPA_VINIYOGA, posture="sit"),
        _step(
            "pranayamam_japa",
            G,
            lang,
            ref="pranayamam",
            posture="sit",
            count=JAPA_PRANAYAMAM[length],
            breath_only=True,
        ),
        _step(
            "avahana",
            G,
            lang,
            lines=[*d.AVAHANA_BEFORE, *touches],
            after=[d.AVAHANA_AFTER[japa_posture]],
            posture="sit",
            diagram="avahana",
        ),
        _step(
            "japa",
            G,
            lang,
            ref="gayatri",
            lines=[d.JAPA_HANDS[t], *d.JAPA_BEFORE, d.JAPA_COUNT_NOTE],
            after=d.JAPA_AFTER,
            mantra=d.GAYATRI,
            count=GAYATRI_COUNT,
            posture=japa_posture,
            facing=face,
            ashtakshari={
                "mantra": s(d.ASHTAKSHARI),
                "count": ASHTAKSHARI_COUNT[length],
                "note": d.ASHTAKSHARI_NOTE[lang],
            },
        ),
        _step("pranayamam_3", G, lang, ref="pranayamam", posture="sit"),
        _step(
            "upasthanam",
            U,
            lang,
            lines=[upasthanam_sankalpa, *d.UPASTHANAM_HEAD],
            hymn=d.UPASTHANAM[t],
            posture="stand",
        ),
        _step("dig_devata", U, lang, lines=d.DIG_DEVATA, diagram="compass"),
        _step("pravara_1", U, lang, ref="pravara", lines=[d.PRAVARA_HOW]),
        _step("dig_namaskaram", U, lang, lines=d.dig_namaskaram(t), diagram="compass"),
        _step("surya_vandanam", U, lang, lines=d.SURYA_VANDANAM),
        _step("pravara_2", U, lang, ref="pravara", lines=[d.PRAVARA_HOW]),
        _step("achamanam_4", U, lang, ref="achamanam", posture="sit"),
        _step("samarpanam", U, lang, lines=d.SAMARPANAM),
    ]
    return Sandhya.model_validate(
        {
            "time": t,
            "length": length,
            "late_after": d.LATE_AFTER[t],
            "late_note": d.LATE_NOTE[lang],
            "steps": steps,
        }
    )
