"""Gayatri japa, from book_Books_sandhyavandhanam.pdf printed p.15-16
(sections 15 గాయత్రీ ఆవాహన and 16 గాయత్రీ జపము; .md ~lines 355-390).

Short = the mantra only. Long adds the book's nyasa lines before
(rishi/chandas/devata with head/nose/heart touches) and the సంపూర్ణమ్ line after
(user-approved 2026-12-08). The count (11 after each yajnopavita) is the user's
practice; the book says 10, 28, 108 or 1008.
"""

from __future__ import annotations

MANTRA = (
    "ఓమ్ భూర్భువస్సువః ।",
    "తత్సవితుర్వరేణ్యమ్ భర్గో దేవస్య",
    "ధీమహి ధియో యోనః ప్రచోదయాత్ ॥",
)

# (te, body_part or None)
AVAHANA = (
    ("గాయత్ర్యై విశ్వామిత్రో ఋషిః", "head"),
    ("దైవీ గాయత్రీ ఛందః", "nose"),
    ("పరమాత్మా దేవతా", "heart"),
    ("గాయత్రీ మహా మంత్ర జపం కరిష్యే", None),
)

SAMPURNAM = "గాయత్ర్యై గాయత్రీ ఛందో గాయత్రీ మహామంత్ర జపం సంపూర్ణమ్ ॥"

TEXT = {
    "avahana": {
        "te": "శిరస్సు, నాసిక, హృదయమును స్పృశిస్తూ",
        "en": "Touch the head, nose and heart as you say each line.",
    },
    "japa": {
        "te": "సూర్యునకు అభిముఖుడై, నారాయణుని ధ్యానిస్తూ జపించవలెను.",
        "en": "Face the sun and recite, meditating on Narayana.",
    },
    "sampurnam": {
        "te": "చేతిలోనికి జలమును తీసుకొని వదలుతూ",
        "en": "Take water in the hand and let it go while saying:",
    },
}
